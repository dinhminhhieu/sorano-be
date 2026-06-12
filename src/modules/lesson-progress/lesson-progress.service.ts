import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma, ProgressStatus } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { buildPaginationMeta } from '../../common/dto/pagination-meta.dto';
import { UpdateLessonProgressDto } from './dto/update-lesson-progress.dto';
import { CompleteLessonDto } from './dto/complete-lesson.dto';

// Trạng thái được coi là "đã hoàn thành" khi tính % tiến độ course.
const DONE_STATUSES: ProgressStatus[] = [
  ProgressStatus.COMPLETED,
  ProgressStatus.PASSED,
];

interface FindMyFilters {
  page?: number;
  limit?: number;
  courseId?: string;
  status?: ProgressStatus;
}

@Injectable()
export class LessonProgressService {
  constructor(private readonly prisma: PrismaService) {}

  // Bắt đầu học 1 lesson: đánh dấu IN_PROGRESS + startedAt nếu chưa có tiến độ.
  async start(userId: string, lessonId: string) {
    await this.ensureLessonExists(lessonId);

    const existing = await this.prisma.lessonProgress.findUnique({
      where: { userId_lessonId: { userId, lessonId } },
    });

    if (!existing) {
      return this.prisma.lessonProgress.create({
        data: {
          userId,
          lessonId,
          status: ProgressStatus.IN_PROGRESS,
          startedAt: new Date(),
        },
      });
    }

    if (existing.status === ProgressStatus.NOT_STARTED) {
      return this.prisma.lessonProgress.update({
        where: { id: existing.id },
        data: {
          status: ProgressStatus.IN_PROGRESS,
          startedAt: existing.startedAt ?? new Date(),
        },
      });
    }

    return existing;
  }

  // Cập nhật tiến độ giữa chừng (cộng dồn timeSpent, ghi đè lastPosition).
  async update(userId: string, lessonId: string, dto: UpdateLessonProgressDto) {
    await this.ensureLessonExists(lessonId);

    return this.prisma.lessonProgress.upsert({
      where: { userId_lessonId: { userId, lessonId } },
      create: {
        userId,
        lessonId,
        status: ProgressStatus.IN_PROGRESS,
        startedAt: new Date(),
        timeSpent: dto.timeSpent ?? 0,
        lastPosition: dto.lastPosition ?? 0,
      },
      update: {
        ...(dto.timeSpent ? { timeSpent: { increment: dto.timeSpent } } : {}),
        ...(dto.lastPosition != null ? { lastPosition: dto.lastPosition } : {}),
      },
    });
  }

  // Hoàn thành lesson: set COMPLETED, tăng attempts, cập nhật bestScore,
  // rồi tính lại % tiến độ của course (nếu user đã enroll).
  async complete(userId: string, lessonId: string, dto: CompleteLessonDto) {
    const { courseId } = await this.ensureLessonExists(lessonId);

    const existing = await this.prisma.lessonProgress.findUnique({
      where: { userId_lessonId: { userId, lessonId } },
      select: { bestScore: true },
    });
    const now = new Date();
    const bestScore = maxScore(existing?.bestScore, dto.score);

    const progress = await this.prisma.lessonProgress.upsert({
      where: { userId_lessonId: { userId, lessonId } },
      create: {
        userId,
        lessonId,
        status: ProgressStatus.COMPLETED,
        startedAt: now,
        completedAt: now,
        attempts: 1,
        timeSpent: dto.timeSpent ?? 0,
        score: dto.score ?? null,
        bestScore: dto.score ?? null,
      },
      update: {
        status: ProgressStatus.COMPLETED,
        completedAt: now,
        attempts: { increment: 1 },
        ...(dto.timeSpent ? { timeSpent: { increment: dto.timeSpent } } : {}),
        score: dto.score ?? null,
        bestScore,
      },
    });

    if (courseId) {
      await this.recomputeEnrollmentProgress(userId, courseId);
    }
    return progress;
  }

  async findMy(userId: string, filters: FindMyFilters) {
    const { page = 1, limit = 20, courseId, status } = filters;
    const where: Prisma.LessonProgressWhereInput = {
      userId,
      ...(status && { status }),
      ...(courseId && { lesson: { unit: { courseId } } }),
    };

    const [items, total] = await Promise.all([
      this.prisma.lessonProgress.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { updatedAt: 'desc' },
      }),
      this.prisma.lessonProgress.count({ where }),
    ]);
    return { items, meta: buildPaginationMeta(total, page, limit) };
  }

  async findMyByLesson(userId: string, lessonId: string) {
    const progress = await this.prisma.lessonProgress.findUnique({
      where: { userId_lessonId: { userId, lessonId } },
    });
    if (!progress) {
      throw new NotFoundException('Chưa có tiến độ cho lesson này');
    }
    return progress;
  }

  // Tính lại progress (%) của CourseEnrollment dựa trên số lesson đã hoàn thành.
  // Không auto-enroll: nếu user chưa đăng ký course thì bỏ qua.
  private async recomputeEnrollmentProgress(userId: string, courseId: string) {
    const enrollment = await this.prisma.courseEnrollment.findUnique({
      where: { userId_courseId: { userId, courseId } },
      select: { id: true, startedAt: true },
    });
    if (!enrollment) return;

    const lessonScope: Prisma.LessonWhereInput = {
      unit: { courseId },
      isDeleted: false,
      status: true,
    };
    const [total, completed] = await Promise.all([
      this.prisma.lesson.count({ where: lessonScope }),
      this.prisma.lessonProgress.count({
        where: { userId, status: { in: DONE_STATUSES }, lesson: lessonScope },
      }),
    ]);

    const progress = total > 0 ? Math.round((completed / total) * 100) : 0;
    const isDone = total > 0 && completed >= total;
    const now = new Date();

    await this.prisma.courseEnrollment.update({
      where: { id: enrollment.id },
      data: {
        progress,
        lastAccessedAt: now,
        startedAt: enrollment.startedAt ?? now,
        status: isDone ? ProgressStatus.COMPLETED : ProgressStatus.IN_PROGRESS,
        ...(isDone ? { completedAt: now } : {}),
      },
    });
  }

  // Lesson phải tồn tại & chưa xoá mềm. Trả về courseId để tính lại enrollment.
  private async ensureLessonExists(lessonId: string) {
    const lesson = await this.prisma.lesson.findFirst({
      where: { id: lessonId, isDeleted: false },
      select: { id: true, unit: { select: { courseId: true } } },
    });
    if (!lesson) {
      throw new NotFoundException('Lesson không tồn tại');
    }
    return { courseId: lesson.unit.courseId };
  }
}

// Lấy điểm cao nhất giữa các giá trị có thật (bỏ qua null/undefined).
function maxScore(...values: Array<number | null | undefined>): number | null {
  const nums = values.filter((v): v is number => typeof v === 'number');
  return nums.length ? Math.max(...nums) : null;
}
