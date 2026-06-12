import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma, ProgressStatus } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { buildPaginationMeta } from '../../common/dto/pagination-meta.dto';
import { CompleteGrammarProgressDto } from './dto/complete-grammar-progress.dto';

interface FindMyFilters {
  page?: number;
  limit?: number;
  status?: ProgressStatus;
}

@Injectable()
export class GrammarProgressService {
  constructor(private readonly prisma: PrismaService) {}

  // Bắt đầu học 1 grammar lesson: đánh dấu IN_PROGRESS nếu chưa có tiến độ.
  async start(userId: string, lessonId: string) {
    await this.ensureLessonExists(lessonId);

    const existing = await this.prisma.userGrammarProgress.findUnique({
      where: { userId_lessonId: { userId, lessonId } },
    });

    if (!existing) {
      return this.prisma.userGrammarProgress.create({
        data: { userId, lessonId, status: ProgressStatus.IN_PROGRESS },
      });
    }

    if (existing.status === ProgressStatus.NOT_STARTED) {
      return this.prisma.userGrammarProgress.update({
        where: { id: existing.id },
        data: { status: ProgressStatus.IN_PROGRESS },
      });
    }

    return existing;
  }

  // Hoàn thành grammar lesson: COMPLETED, tăng attempts, cập nhật bestScore.
  async complete(
    userId: string,
    lessonId: string,
    dto: CompleteGrammarProgressDto,
  ) {
    await this.ensureLessonExists(lessonId);

    const existing = await this.prisma.userGrammarProgress.findUnique({
      where: { userId_lessonId: { userId, lessonId } },
      select: { bestScore: true },
    });
    const bestScore = maxScore(existing?.bestScore, dto.score);

    return this.prisma.userGrammarProgress.upsert({
      where: { userId_lessonId: { userId, lessonId } },
      create: {
        userId,
        lessonId,
        status: ProgressStatus.COMPLETED,
        completedAt: new Date(),
        attempts: 1,
        score: dto.score ?? null,
        bestScore: dto.score ?? null,
      },
      update: {
        status: ProgressStatus.COMPLETED,
        completedAt: new Date(),
        attempts: { increment: 1 },
        score: dto.score ?? null,
        bestScore,
      },
    });
  }

  async findMy(userId: string, filters: FindMyFilters) {
    const { page = 1, limit = 20, status } = filters;
    const where: Prisma.UserGrammarProgressWhereInput = {
      userId,
      ...(status && { status }),
    };

    const [items, total] = await Promise.all([
      this.prisma.userGrammarProgress.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { updatedAt: 'desc' },
      }),
      this.prisma.userGrammarProgress.count({ where }),
    ]);
    return { items, meta: buildPaginationMeta(total, page, limit) };
  }

  async findMyByLesson(userId: string, lessonId: string) {
    const progress = await this.prisma.userGrammarProgress.findUnique({
      where: { userId_lessonId: { userId, lessonId } },
    });
    if (!progress) {
      throw new NotFoundException('Chưa có tiến độ cho bài ngữ pháp này');
    }
    return progress;
  }

  private async ensureLessonExists(lessonId: string) {
    const lesson = await this.prisma.grammarLesson.findFirst({
      where: { id: lessonId, isDeleted: false },
      select: { id: true },
    });
    if (!lesson) {
      throw new NotFoundException('Grammar lesson không tồn tại');
    }
  }
}

// Lấy điểm cao nhất giữa các giá trị có thật (bỏ qua null/undefined).
function maxScore(...values: Array<number | null | undefined>): number | null {
  const nums = values.filter((v): v is number => typeof v === 'number');
  return nums.length ? Math.max(...nums) : null;
}
