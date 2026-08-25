import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { AttemptStatus, Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { buildPaginationMeta } from '../../common/dto/pagination-meta.dto';
import {
  NON_AUTO_TYPES,
  gradeQuestion,
  sanitizeQuestionForPlay,
} from '../../common/grading/question-grading';
import { SubmitExerciseAttemptDto } from './dto/submit-exercise-attempt.dto';

interface FindMyFilters {
  page?: number;
  limit?: number;
  exerciseId?: string;
  status?: AttemptStatus;
}

@Injectable()
export class ExerciseAttemptsService {
  constructor(private readonly prisma: PrismaService) {}

  // Bắt đầu làm bài: trả về attempt + nội dung exercise đã khử đáp án.
  // Nếu đang có attempt IN_PROGRESS cho exercise này thì tái sử dụng.
  async start(userId: string, exerciseId: string) {
    const exercise = await this.prisma.exercise.findFirst({
      where: { id: exerciseId, isDeleted: false, status: true },
      include: {
        questions: {
          where: { isDeleted: false, status: true },
          orderBy: { order: 'asc' },
          include: { options: { orderBy: { order: 'asc' } } },
        },
      },
    });
    if (!exercise) {
      throw new NotFoundException('Exercise không tồn tại');
    }

    let attempt = await this.prisma.exerciseAttempt.findFirst({
      where: { userId, exerciseId, status: AttemptStatus.IN_PROGRESS },
    });
    if (!attempt) {
      attempt = await this.prisma.exerciseAttempt.create({
        data: {
          userId,
          exerciseId,
          status: AttemptStatus.IN_PROGRESS,
          totalCount: exercise.questions.length,
        },
      });
    }

    return {
      attempt,
      exercise: {
        id: exercise.id,
        title: exercise.title,
        description: exercise.description,
        instructions: exercise.instructions,
        skillId: exercise.skillId,
        timeLimit: exercise.timeLimit,
        passingScore: exercise.passingScore,
        shuffleQuestions: exercise.shuffleQuestions,
      },
      questions: exercise.questions.map((q) => sanitizeQuestionForPlay(q)),
    };
  }

  // Nộp bài: chấm tự động câu khách quan, lưu UserAnswer, cập nhật attempt.
  async submit(
    userId: string,
    attemptId: string,
    dto: SubmitExerciseAttemptDto,
  ) {
    const attempt = await this.prisma.exerciseAttempt.findUnique({
      where: { id: attemptId },
      include: {
        exercise: {
          include: {
            questions: {
              where: { isDeleted: false, status: true },
              include: { options: true },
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

    const questions = attempt.exercise.questions;
    const answerMap = new Map(dto.answers.map((a) => [a.questionId, a]));

    let correctCount = 0;
    let rawEarned = 0;
    let maxScore = 0;
    const rows: Prisma.UserAnswerCreateManyInput[] = [];

    for (const question of questions) {
      const submitted = answerMap.get(question.id);
      const { isCorrect, autoGraded } = gradeQuestion(question, submitted);
      if (autoGraded) maxScore += question.points;
      const pointsEarned = isCorrect ? question.points : 0;
      if (isCorrect) correctCount += 1;
      rawEarned += pointsEarned;

      // Chỉ lưu UserAnswer cho câu user thực sự trả lời.
      if (submitted) {
        rows.push({
          userId,
          questionId: question.id,
          exerciseAttemptId: attempt.id,
          selectedOptionIds: submitted.selectedOptionIds ?? [],
          answerText: submitted.answerText ?? null,
          isCorrect,
          pointsEarned,
          timeSpent: submitted.timeSpent ?? 0,
          ...(submitted.metadata !== undefined
            ? { metadata: submitted.metadata as Prisma.InputJsonValue }
            : {}),
        });
      }
    }

    const score = maxScore > 0 ? Math.round((rawEarned / maxScore) * 100) : 0;
    const isPassed = maxScore > 0 && score >= attempt.exercise.passingScore;

    await this.prisma.$transaction([
      this.prisma.userAnswer.createMany({ data: rows }),
      this.prisma.exerciseAttempt.update({
        where: { id: attempt.id },
        data: {
          status: AttemptStatus.GRADED,
          score,
          maxScore,
          correctCount,
          totalCount: questions.length,
          isPassed,
          timeSpent: dto.timeSpent ?? attempt.timeSpent,
          submittedAt: new Date(),
        },
      }),
    ]);

    return this.findById(userId, attempt.id);
  }

  async findMy(userId: string, filters: FindMyFilters) {
    const { page = 1, limit = 20, exerciseId, status } = filters;
    const where: Prisma.ExerciseAttemptWhereInput = {
      userId,
      ...(exerciseId && { exerciseId }),
      ...(status && { status }),
    };

    const [items, total] = await Promise.all([
      this.prisma.exerciseAttempt.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { startedAt: 'desc' },
      }),
      this.prisma.exerciseAttempt.count({ where }),
    ]);
    return { items, meta: buildPaginationMeta(total, page, limit) };
  }

  // Chi tiết 1 attempt + đáp án đã chấm (mở khoá đáp án đúng + giải thích).
  async findById(userId: string, attemptId: string) {
    const attempt = await this.prisma.exerciseAttempt.findUnique({
      where: { id: attemptId },
      include: {
        answers: { include: { question: { include: { options: true } } } },
      },
    });
    if (!attempt || attempt.userId !== userId) {
      throw new NotFoundException('Attempt không tồn tại');
    }

    const { answers, ...attemptScalar } = attempt;
    return {
      attempt: attemptScalar,
      answers: answers.map((ans) => {
        const question = ans.question;
        return {
          questionId: ans.questionId,
          type: question.type,
          content: question.content,
          translation: question.translation,
          isCorrect: ans.isCorrect,
          autoGraded: !NON_AUTO_TYPES.includes(question.type),
          pointsEarned: ans.pointsEarned,
          points: question.points,
          selectedOptionIds: ans.selectedOptionIds,
          answerText: ans.answerText,
          options: question.options.map((o) => ({
            id: o.id,
            content: o.content,
            isCorrect: o.isCorrect,
          })),
          correctOptionIds: question.options
            .filter((o) => o.isCorrect)
            .map((o) => o.id),
          correctAnswer: question.correctAnswer,
          explanation: question.explanation,
        };
      }),
    };
  }
}
