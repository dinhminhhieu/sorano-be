import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, RubricAggregationMethod } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { buildPaginationMeta } from '../../common/dto/pagination-meta.dto';
import {
  CreateGradingSessionDto,
  CriterionScoreInput,
} from './dto/create-grading-session.dto';

@Injectable()
export class GradingSessionsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateGradingSessionDto, reviewerId: string) {
    // Polymorphic: exactly 1 trong (writingSubmissionId, audioSubmissionId)
    const hasWriting = !!dto.writingSubmissionId;
    const hasAudio = !!dto.audioSubmissionId;
    if (hasWriting === hasAudio) {
      throw new BadRequestException(
        'Phải có đúng 1 trong (writingSubmissionId, audioSubmissionId)',
      );
    }

    // Load rubric version + criteria để validate score & tính overall
    const version = await this.prisma.rubricVersion.findUnique({
      where: { id: dto.rubricVersionId },
      include: { criteria: true },
    });
    if (!version) {
      throw new NotFoundException('Rubric version không tồn tại');
    }
    if (!version.isPublished) {
      throw new BadRequestException(
        'Rubric version chưa publish — không thể dùng để chấm',
      );
    }

    this.validateCriterionScores(dto.criterionScores, version.criteria);

    const overallScore = this.aggregateOverallScore(
      dto.criterionScores,
      version.criteria,
      version.aggregationMethod,
    );

    return this.prisma.gradingSession.create({
      data: {
        writingSubmissionId: dto.writingSubmissionId,
        audioSubmissionId: dto.audioSubmissionId,
        rubricVersionId: dto.rubricVersionId,
        overallScore,
        graderType: dto.graderType,
        reviewerId: dto.graderType === 'HUMAN' ? reviewerId : null,
        aiModel: dto.graderType === 'AI' ? dto.aiModel : null,
        comment: dto.comment,
        corrections: dto.corrections as Prisma.InputJsonValue | undefined,
        suggestions: dto.suggestions,
        testAttemptId: dto.testAttemptId,
        criterionScores: {
          create: dto.criterionScores.map((cs) => ({
            rubricCriterionId: cs.rubricCriterionId,
            score: cs.score,
            comment: cs.comment,
          })),
        },
      },
      include: { criterionScores: true },
    });
  }

  async findAll(
    page = 1,
    limit = 20,
    writingSubmissionId?: string,
    audioSubmissionId?: string,
    testAttemptId?: string,
  ) {
    const where: Prisma.GradingSessionWhereInput = {
      ...(writingSubmissionId ? { writingSubmissionId } : {}),
      ...(audioSubmissionId ? { audioSubmissionId } : {}),
      ...(testAttemptId ? { testAttemptId } : {}),
    };
    const [items, total] = await Promise.all([
      this.prisma.gradingSession.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: { criterionScores: true },
      }),
      this.prisma.gradingSession.count({ where }),
    ]);
    return { items, meta: buildPaginationMeta(total, page, limit) };
  }

  async findById(id: string, requestingUserId: string, isAdmin: boolean) {
    const session = await this.prisma.gradingSession.findUnique({
      where: { id },
      include: {
        criterionScores: { include: { rubricCriterion: true } },
        rubricVersion: { include: { rubric: true } },
        writingSubmission: true,
        audioSubmission: true,
      },
    });
    if (!session) {
      throw new NotFoundException('Grading session không tồn tại');
    }
    if (!isAdmin) {
      const ownerId =
        session.writingSubmission?.userId ?? session.audioSubmission?.userId;
      if (ownerId !== requestingUserId) {
        throw new ForbiddenException('Không có quyền xem grading này');
      }
    }
    return session;
  }

  /**
   * Set 1 session làm primary cho submission. Tự động unset isPrimary của các
   * session khác cùng submission (chỉ 1 primary tại 1 thời điểm).
   */
  async setPrimary(id: string, isPrimary: boolean) {
    const session = await this.prisma.gradingSession.findUnique({
      where: { id },
    });
    if (!session) {
      throw new NotFoundException('Grading session không tồn tại');
    }

    if (!isPrimary) {
      return this.prisma.gradingSession.update({
        where: { id },
        data: { isPrimary: false },
      });
    }

    const submissionFilter = session.writingSubmissionId
      ? { writingSubmissionId: session.writingSubmissionId }
      : { audioSubmissionId: session.audioSubmissionId! };

    return this.prisma.$transaction(async (tx) => {
      await tx.gradingSession.updateMany({
        where: { ...submissionFilter, NOT: { id } },
        data: { isPrimary: false },
      });
      return tx.gradingSession.update({
        where: { id },
        data: { isPrimary: true },
      });
    });
  }

  // ============================
  // Helpers
  // ============================

  private validateCriterionScores(
    scores: CriterionScoreInput[],
    criteria: {
      id: string;
      minScore: number;
      maxScore: number;
      step: number;
    }[],
  ) {
    const criterionMap = new Map(criteria.map((c) => [c.id, c]));
    const seen = new Set<string>();
    for (const s of scores) {
      const c = criterionMap.get(s.rubricCriterionId);
      if (!c) {
        throw new BadRequestException(
          `Criterion ${s.rubricCriterionId} không thuộc rubric version này`,
        );
      }
      if (seen.has(s.rubricCriterionId)) {
        throw new BadRequestException(
          `Trùng criterion: ${s.rubricCriterionId}`,
        );
      }
      seen.add(s.rubricCriterionId);
      if (s.score < c.minScore || s.score > c.maxScore) {
        throw new BadRequestException(
          `Score ${s.score} ngoài khoảng [${c.minScore}, ${c.maxScore}] của criterion`,
        );
      }
      // Step check (tolerant với float precision)
      const stepCount = (s.score - c.minScore) / c.step;
      if (Math.abs(stepCount - Math.round(stepCount)) > 1e-6) {
        throw new BadRequestException(
          `Score ${s.score} không khớp step=${c.step} (min=${c.minScore})`,
        );
      }
    }
  }

  private aggregateOverallScore(
    scores: CriterionScoreInput[],
    criteria: { id: string; weight: number }[],
    method: RubricAggregationMethod,
  ): number {
    const weightMap = new Map(criteria.map((c) => [c.id, c.weight]));
    switch (method) {
      case 'SUM':
        return scores.reduce((sum, s) => sum + s.score, 0);
      case 'AVG':
        return scores.reduce((sum, s) => sum + s.score, 0) / scores.length;
      case 'WEIGHTED_AVG': {
        let weightedSum = 0;
        let totalWeight = 0;
        for (const s of scores) {
          const w = weightMap.get(s.rubricCriterionId) ?? 1;
          weightedSum += s.score * w;
          totalWeight += w;
        }
        return totalWeight > 0 ? weightedSum / totalWeight : 0;
      }
      default:
        return 0;
    }
  }
}
