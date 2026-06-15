import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  AttemptStatus,
  OverallAggregationMethod,
  Prisma,
  QuestionType,
  RubricAggregationMethod,
  ScoringMode,
  SectionResultType,
} from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { buildPaginationMeta } from '../../common/dto/pagination-meta.dto';
import {
  gradeQuestion,
  sanitizeQuestionForPlay,
} from '../../common/grading/question-grading';
import { SubmitTestAttemptDto } from './dto/submit-test-attempt.dto';

// Câu trả lời bằng audio → tạo AudioSubmission.
const AUDIO_TYPES: QuestionType[] = [
  QuestionType.SPEAKING_REPEAT,
  QuestionType.SPEAKING_FREE,
  QuestionType.PRONUNCIATION,
];

interface FindMyFilters {
  page?: number;
  limit?: number;
  testId?: string;
  status?: AttemptStatus;
}

@Injectable()
export class TestAttemptsService {
  constructor(private readonly prisma: PrismaService) {}

  // Bắt đầu thi: trả attempt + test + sections (đã khử đáp án).
  // Tái dùng attempt IN_PROGRESS nếu có; check attemptLimit khi tạo mới.
  async start(userId: string, testId: string) {
    const test = await this.prisma.test.findFirst({
      where: { id: testId, isDeleted: false, isPublished: true, status: true },
      include: {
        sections: {
          orderBy: { order: 'asc' },
          include: {
            questions: {
              where: { isDeleted: false, status: true },
              orderBy: { order: 'asc' },
              include: { options: { orderBy: { order: 'asc' } } },
            },
          },
        },
      },
    });
    if (!test) {
      throw new NotFoundException('Test không tồn tại hoặc chưa published');
    }

    let attempt = await this.prisma.testAttempt.findFirst({
      where: { userId, testId, status: AttemptStatus.IN_PROGRESS },
    });
    if (!attempt) {
      if (test.attemptLimit != null) {
        const used = await this.prisma.testAttempt.count({
          where: { userId, testId, status: { not: AttemptStatus.IN_PROGRESS } },
        });
        if (used >= test.attemptLimit) {
          throw new ForbiddenException('Bạn đã hết lượt làm bài thi này');
        }
      }
      const totalQuestions = test.sections.reduce(
        (sum, s) => sum + s.questions.length,
        0,
      );
      const now = new Date();
      attempt = await this.prisma.testAttempt.create({
        data: {
          userId,
          testId,
          status: AttemptStatus.IN_PROGRESS,
          totalCount: totalQuestions,
          expiresAt:
            test.durationMinutes > 0
              ? new Date(now.getTime() + test.durationMinutes * 60_000)
              : null,
        },
      });
    }

    return {
      attempt,
      test: {
        id: test.id,
        title: test.title,
        description: test.description,
        type: test.type,
        durationMinutes: test.durationMinutes,
        totalQuestions: test.totalQuestions,
        passingScore: test.passingScore,
        shuffleQuestions: test.shuffleQuestions,
      },
      sections: test.sections.map((s) => ({
        id: s.id,
        name: s.name,
        description: s.description,
        skillId: s.skillId,
        durationMinutes: s.durationMinutes,
        order: s.order,
        instructions: s.instructions,
        shuffleQuestions: s.shuffleQuestions,
        scoringMode: s.scoringMode,
        questions: s.questions.map((q) => sanitizeQuestionForPlay(q)),
      })),
    };
  }

  // Nộp bài thi. AUTO_CONVERSION → chấm + quy đổi ngay (TestSectionResult).
  // RUBRIC_BASED → tạo Writing/Audio submission chờ chấm. Nếu có submission chờ
  // chấm → status SUBMITTED; ngược lại finalize luôn (GRADED + aggregate).
  async submit(userId: string, attemptId: string, dto: SubmitTestAttemptDto) {
    const attempt = await this.prisma.testAttempt.findUnique({
      where: { id: attemptId },
      include: {
        test: {
          include: {
            aggregationRule: true,
            sections: {
              orderBy: { order: 'asc' },
              include: {
                conversionTable: { include: { rules: true } },
                questions: {
                  where: { isDeleted: false, status: true },
                  include: { options: true },
                },
              },
            },
          },
        },
      },
    });
    if (!attempt || attempt.userId !== userId) {
      throw new NotFoundException('Attempt không tồn tại');
    }
    if (attempt.status !== AttemptStatus.IN_PROGRESS) {
      throw new BadRequestException('Attempt này đã được nộp');
    }

    const answerMap = new Map(dto.answers.map((a) => [a.questionId, a]));
    const now = new Date();

    let totalCorrect = 0;
    let totalRaw = 0;
    let totalMax = 0;
    let pendingRubric = false;
    const autoSectionScores: number[] = [];

    await this.prisma.$transaction(async (tx) => {
      for (const section of attempt.test.sections) {
        if (section.scoringMode === ScoringMode.AUTO_CONVERSION) {
          let secCorrect = 0;
          let secRaw = 0;
          let secMax = 0;
          for (const q of section.questions) {
            const ans = answerMap.get(q.id);
            const { isCorrect, autoGraded } = gradeQuestion(q, ans);
            if (autoGraded) secMax += q.points;
            const pts = isCorrect ? q.points : 0;
            if (isCorrect) secCorrect += 1;
            secRaw += pts;
            if (ans) {
              await tx.userAnswer.create({
                data: {
                  userId,
                  questionId: q.id,
                  testAttemptId: attempt.id,
                  selectedOptionIds: ans.selectedOptionIds ?? [],
                  answerText: ans.answerText ?? null,
                  isCorrect,
                  pointsEarned: pts,
                  timeSpent: ans.timeSpent ?? 0,
                  ...(ans.metadata !== undefined
                    ? { metadata: ans.metadata as Prisma.InputJsonValue }
                    : {}),
                },
              });
            }
          }
          totalCorrect += secCorrect;
          totalRaw += secRaw;
          totalMax += secMax;

          const { score, maxScore } = computeAutoSectionScore(
            section,
            secCorrect,
            secRaw,
            secMax,
          );
          await tx.testSectionResult.create({
            data: {
              testAttemptId: attempt.id,
              testSectionId: section.id,
              score,
              maxScore,
              correctCount: secCorrect,
              totalCount: section.questions.length,
            },
          });
          autoSectionScores.push(score);
        } else {
          // RUBRIC_BASED: tạo submission cho từng câu tự luận, chờ chấm rubric.
          for (const q of section.questions) {
            const ans = answerMap.get(q.id);
            if (!ans) continue;

            if (q.type === QuestionType.ESSAY) {
              const ws = await tx.writingSubmission.create({
                data: {
                  userId,
                  questionId: q.id,
                  testAttemptId: attempt.id,
                  content: ans.answerText ?? '',
                  wordCount: countWords(ans.answerText ?? ''),
                  timeSpent: ans.timeSpent ?? 0,
                },
              });
              await tx.userAnswer.create({
                data: {
                  userId,
                  questionId: q.id,
                  testAttemptId: attempt.id,
                  writingSubmissionId: ws.id,
                  answerText: ans.answerText ?? null,
                  timeSpent: ans.timeSpent ?? 0,
                },
              });
              pendingRubric = true;
            } else if (AUDIO_TYPES.includes(q.type) && ans.audioUrl) {
              const audio = await tx.audioSubmission.create({
                data: {
                  userId,
                  questionId: q.id,
                  testAttemptId: attempt.id,
                  audioUrl: ans.audioUrl,
                  transcript: ans.transcript ?? null,
                  duration: ans.duration ?? 0,
                },
              });
              await tx.userAnswer.create({
                data: {
                  userId,
                  questionId: q.id,
                  testAttemptId: attempt.id,
                  audioSubmissionId: audio.id,
                  timeSpent: ans.timeSpent ?? 0,
                },
              });
              pendingRubric = true;
            } else {
              // Không khớp essay/audio → lưu đáp án thô, không chấm.
              await tx.userAnswer.create({
                data: {
                  userId,
                  questionId: q.id,
                  testAttemptId: attempt.id,
                  selectedOptionIds: ans.selectedOptionIds ?? [],
                  answerText: ans.answerText ?? null,
                  timeSpent: ans.timeSpent ?? 0,
                  ...(ans.metadata !== undefined
                    ? { metadata: ans.metadata as Prisma.InputJsonValue }
                    : {}),
                },
              });
            }
          }
        }
      }

      const score = totalMax > 0 ? Math.round((totalRaw / totalMax) * 100) : 0;
      const isPassed = totalMax > 0 && score >= attempt.test.passingScore;

      const base = {
        score,
        maxScore: totalMax,
        correctCount: totalCorrect,
        totalCount: attempt.totalCount,
        isPassed,
        timeSpent: dto.timeSpent ?? attempt.timeSpent,
        submittedAt: now,
      };

      if (pendingRubric) {
        await tx.testAttempt.update({
          where: { id: attempt.id },
          data: { ...base, status: AttemptStatus.SUBMITTED },
        });
      } else {
        const overall = aggregateOverall(
          attempt.test.aggregationRule,
          autoSectionScores,
          totalCorrect,
        );
        await tx.testAttempt.update({
          where: { id: attempt.id },
          data: {
            ...base,
            status: AttemptStatus.GRADED,
            scaledScore: overall.scaledScore,
            levelResult: overall.levelResult,
          },
        });
      }
    });

    return this.findById(userId, attempt.id);
  }

  async findMy(userId: string, filters: FindMyFilters) {
    const { page = 1, limit = 20, testId, status } = filters;
    const where: Prisma.TestAttemptWhereInput = {
      userId,
      ...(testId && { testId }),
      ...(status && { status }),
    };

    const [items, total] = await Promise.all([
      this.prisma.testAttempt.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { startedAt: 'desc' },
      }),
      this.prisma.testAttempt.count({ where }),
    ]);
    return { items, meta: buildPaginationMeta(total, page, limit) };
  }

  // Chi tiết 1 lượt thi. Nếu đang SUBMITTED → thử finalize (lazy) khi mọi
  // bài tự luận đã được chấm primary.
  async findById(userId: string, attemptId: string) {
    let attempt = await this.loadAttemptForResult(attemptId);
    if (!attempt || attempt.userId !== userId) {
      throw new NotFoundException('Attempt không tồn tại');
    }

    if (attempt.status === AttemptStatus.SUBMITTED) {
      const finalized = await this.finalizeIfReady(attempt);
      if (finalized) {
        attempt = await this.loadAttemptForResult(attemptId);
      }
    }
    // attempt chắc chắn non-null tại đây (vừa load lại nếu finalize).
    const current = attempt!;

    const { sectionResults } = current;
    return {
      attempt: stripResultRelations(current),
      sectionResults: sectionResults.map((r) => ({
        id: r.id,
        testSectionId: r.testSectionId,
        score: r.score,
        maxScore: r.maxScore,
        correctCount: r.correctCount,
        totalCount: r.totalCount,
        timeSpent: r.timeSpent,
      })),
    };
  }

  private loadAttemptForResult(id: string) {
    return this.prisma.testAttempt.findUnique({
      where: { id },
      include: {
        sectionResults: true,
        test: {
          include: {
            aggregationRule: true,
            sections: {
              include: {
                rubricVersion: { include: { criteria: true } },
                questions: {
                  where: { isDeleted: false, status: true },
                  select: { id: true, type: true },
                },
              },
            },
          },
        },
      },
    });
  }

  // Trả về true nếu đã chuyển sang GRADED. False nếu còn bài chưa chấm xong.
  private async finalizeIfReady(
    attempt: NonNullable<
      Awaited<ReturnType<TestAttemptsService['loadAttemptForResult']>>
    >,
  ): Promise<boolean> {
    const rubricSections = attempt.test.sections.filter(
      (s) => s.scoringMode === ScoringMode.RUBRIC_BASED,
    );

    const [writingSubs, audioSubs, primarySessions] = await Promise.all([
      this.prisma.writingSubmission.findMany({
        where: { testAttemptId: attempt.id },
        select: { questionId: true },
      }),
      this.prisma.audioSubmission.findMany({
        where: { testAttemptId: attempt.id },
        select: { questionId: true },
      }),
      this.prisma.gradingSession.findMany({
        where: { testAttemptId: attempt.id, isPrimary: true },
        include: {
          writingSubmission: { select: { questionId: true } },
          audioSubmission: { select: { questionId: true } },
        },
      }),
    ]);

    const scoreByQuestion = new Map<string, number>();
    for (const gs of primarySessions) {
      const qid =
        gs.writingSubmission?.questionId ?? gs.audioSubmission?.questionId;
      if (qid && gs.overallScore != null) {
        scoreByQuestion.set(qid, gs.overallScore);
      }
    }

    const submittedQuestionIds = [...writingSubs, ...audioSubs]
      .map((s) => s.questionId)
      .filter((v): v is string => !!v);
    const stillUngraded = submittedQuestionIds.some(
      (qid) => !scoreByQuestion.has(qid),
    );
    if (stillUngraded) return false;

    await this.prisma.$transaction(async (tx) => {
      for (const section of rubricSections) {
        const scores = section.questions
          .map((q) => scoreByQuestion.get(q.id))
          .filter((v): v is number => v != null);
        const secScore = avg(scores);
        const secMax = rubricMaxOverall(section.rubricVersion);
        await tx.testSectionResult.upsert({
          where: {
            testAttemptId_testSectionId: {
              testAttemptId: attempt.id,
              testSectionId: section.id,
            },
          },
          create: {
            testAttemptId: attempt.id,
            testSectionId: section.id,
            score: secScore,
            maxScore: secMax,
            correctCount: 0,
            totalCount: section.questions.length,
          },
          update: { score: secScore, maxScore: secMax },
        });
      }

      const allResults = await tx.testSectionResult.findMany({
        where: { testAttemptId: attempt.id },
      });
      const overall = aggregateOverall(
        attempt.test.aggregationRule,
        allResults.map((r) => r.score),
        attempt.correctCount,
      );
      await tx.testAttempt.update({
        where: { id: attempt.id },
        data: {
          status: AttemptStatus.GRADED,
          scaledScore: overall.scaledScore,
          levelResult: overall.levelResult,
        },
      });
    });
    return true;
  }
}

// ============================================================================
// Pure helpers (scoring / conversion / aggregation)
// ============================================================================

interface ConversionRuleLite {
  rawMin: number;
  rawMax: number;
  resultValue: string;
}
interface SectionAutoLite {
  conversionTable: {
    resultType: SectionResultType;
    rules: ConversionRuleLite[];
  } | null;
}

// Điểm 1 section AUTO_CONVERSION. Có conversionTable (NUMBER/BAND) → quy đổi
// raw→scaled; CEFR_LEVEL hoặc không có bảng → giữ điểm thô.
function computeAutoSectionScore(
  section: SectionAutoLite,
  secCorrect: number,
  secRaw: number,
  secMax: number,
): { score: number; maxScore: number } {
  const table = section.conversionTable;
  if (table) {
    const rule = table.rules.find(
      (r) => secCorrect >= r.rawMin && secCorrect <= r.rawMax,
    );
    if (
      rule &&
      (table.resultType === SectionResultType.NUMBER ||
        table.resultType === SectionResultType.BAND)
    ) {
      const val = parseFloat(rule.resultValue);
      if (!Number.isNaN(val)) {
        return { score: val, maxScore: maxNumericResult(table.rules) };
      }
    }
  }
  return { score: secRaw, maxScore: secMax };
}

function maxNumericResult(rules: ConversionRuleLite[]): number {
  let max = 0;
  for (const r of rules) {
    const v = parseFloat(r.resultValue);
    if (!Number.isNaN(v) && v > max) max = v;
  }
  return max;
}

interface AggregationRuleLite {
  method: OverallAggregationMethod;
  config: Prisma.JsonValue | null;
}
interface OverallResult {
  scaledScore: number | null;
  levelResult: string | null;
}

// Gộp điểm các section thành điểm tổng theo OverallAggregationRule.
function aggregateOverall(
  rule: AggregationRuleLite | null,
  sectionScores: number[],
  totalRawCorrect: number,
): OverallResult {
  if (!rule) {
    return {
      scaledScore: sectionScores.length ? round2(sum(sectionScores)) : null,
      levelResult: null,
    };
  }
  switch (rule.method) {
    case OverallAggregationMethod.SUM:
      return { scaledScore: round2(sum(sectionScores)), levelResult: null };
    case OverallAggregationMethod.AVG:
      return { scaledScore: round2(avg(sectionScores)), levelResult: null };
    case OverallAggregationMethod.AVG_ROUND_IELTS:
      return { scaledScore: roundHalf(avg(sectionScores)), levelResult: null };
    case OverallAggregationMethod.MAX:
      return {
        scaledScore: sectionScores.length ? Math.max(...sectionScores) : null,
        levelResult: null,
      };
    case OverallAggregationMethod.CEFR_FROM_RAW:
      return {
        scaledScore: null,
        levelResult: cefrFromConfig(rule.config, totalRawCorrect),
      };
    // CUSTOM: formula chưa hỗ trợ ở phase này.
    default:
      return { scaledScore: null, levelResult: null };
  }
}

// Giả định config = { thresholds: [{ minRaw: number, level: string }, ...] }.
// Chọn level có minRaw lớn nhất mà <= raw.
function cefrFromConfig(
  config: Prisma.JsonValue | null,
  raw: number,
): string | null {
  if (!config || typeof config !== 'object' || Array.isArray(config)) {
    return null;
  }
  const thresholds = (config as { thresholds?: unknown }).thresholds;
  if (!Array.isArray(thresholds)) return null;

  let best: { minRaw: number; level: string } | null = null;
  for (const t of thresholds) {
    if (!t || typeof t !== 'object' || Array.isArray(t)) continue;
    const obj = t as Record<string, unknown>;
    if (typeof obj.minRaw === 'number' && typeof obj.level === 'string') {
      if (raw >= obj.minRaw && (!best || obj.minRaw > best.minRaw)) {
        best = { minRaw: obj.minRaw, level: obj.level };
      }
    }
  }
  return best?.level ?? null;
}

interface RubricVersionLite {
  aggregationMethod: RubricAggregationMethod;
  criteria: { maxScore: number; weight: number }[];
}

// Điểm tối đa lý thuyết của 1 rubric version (gộp maxScore các criterion).
function rubricMaxOverall(version: RubricVersionLite | null): number {
  if (!version || version.criteria.length === 0) return 0;
  const { criteria } = version;
  switch (version.aggregationMethod) {
    case RubricAggregationMethod.SUM:
      return sum(criteria.map((c) => c.maxScore));
    case RubricAggregationMethod.WEIGHTED_AVG: {
      let weighted = 0;
      let totalWeight = 0;
      for (const c of criteria) {
        weighted += c.maxScore * c.weight;
        totalWeight += c.weight;
      }
      return totalWeight > 0 ? round2(weighted / totalWeight) : 0;
    }
    default:
      return round2(avg(criteria.map((c) => c.maxScore)));
  }
}

function countWords(content: string): number {
  const trimmed = content.trim();
  return trimmed ? trimmed.split(/\s+/).length : 0;
}
function sum(nums: number[]): number {
  return nums.reduce((a, b) => a + b, 0);
}
function avg(nums: number[]): number {
  return nums.length ? sum(nums) / nums.length : 0;
}
function round2(n: number): number {
  return Math.round(n * 100) / 100;
}
function roundHalf(n: number): number {
  return Math.round(n * 2) / 2;
}

// Bỏ các quan hệ include khỏi object attempt để trả về scalar thuần.
function stripResultRelations<
  T extends { sectionResults: unknown; test: unknown },
>(attempt: T): Omit<T, 'sectionResults' | 'test'> {
  const { sectionResults: _sr, test: _t, ...scalar } = attempt;
  void _sr;
  void _t;
  return scalar;
}
