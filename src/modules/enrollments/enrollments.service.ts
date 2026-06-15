import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, ProgressStatus } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { buildPaginationMeta } from '../../common/dto/pagination-meta.dto';
import { REF_SELECT } from '../../common/dto/reference.dto';

const COURSE_SUMMARY_SELECT = {
  id: true,
  title: true,
  slug: true,
  thumbnailUrl: true,
  skill: { select: REF_SELECT },
  totalLessons: true,
} satisfies Prisma.CourseSelect;

interface FindMyFilters {
  page?: number;
  limit?: number;
  status?: ProgressStatus;
}

@Injectable()
export class EnrollmentsService {
  constructor(private readonly prisma: PrismaService) {}

  // Đăng ký 1 course đang published. Tăng counter enrollmentCount trong transaction.
  async enroll(userId: string, courseId: string) {
    const course = await this.prisma.course.findFirst({
      where: {
        id: courseId,
        isDeleted: false,
        isPublished: true,
        status: true,
      },
      select: { id: true },
    });
    if (!course) {
      throw new NotFoundException('Course không tồn tại hoặc chưa published');
    }

    const existing = await this.prisma.courseEnrollment.findUnique({
      where: { userId_courseId: { userId, courseId } },
      select: { id: true },
    });
    if (existing) {
      throw new ConflictException('Bạn đã đăng ký khoá học này');
    }

    const [enrollment] = await this.prisma.$transaction([
      this.prisma.courseEnrollment.create({
        data: { userId, courseId },
        include: { course: { select: COURSE_SUMMARY_SELECT } },
      }),
      this.prisma.course.update({
        where: { id: courseId },
        data: { enrollmentCount: { increment: 1 } },
      }),
    ]);
    return enrollment;
  }

  // Danh sách enrollment của chính user (kèm tóm tắt course).
  async findMy(userId: string, filters: FindMyFilters) {
    const { page = 1, limit = 20, status } = filters;
    const where: Prisma.CourseEnrollmentWhereInput = {
      userId,
      ...(status && { status }),
    };

    const [items, total] = await Promise.all([
      this.prisma.courseEnrollment.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { enrolledAt: 'desc' },
        include: { course: { select: COURSE_SUMMARY_SELECT } },
      }),
      this.prisma.courseEnrollment.count({ where }),
    ]);
    return { items, meta: buildPaginationMeta(total, page, limit) };
  }

  // Enrollment của user cho 1 course cụ thể.
  async findMyByCourse(userId: string, courseId: string) {
    const enrollment = await this.prisma.courseEnrollment.findUnique({
      where: { userId_courseId: { userId, courseId } },
      include: { course: { select: COURSE_SUMMARY_SELECT } },
    });
    if (!enrollment) {
      throw new NotFoundException('Bạn chưa đăng ký khoá học này');
    }
    return enrollment;
  }

  // Huỷ đăng ký. CourseEnrollment không có soft-delete → hard delete + giảm counter.
  async unenroll(userId: string, courseId: string) {
    const existing = await this.prisma.courseEnrollment.findUnique({
      where: { userId_courseId: { userId, courseId } },
      select: { id: true },
    });
    if (!existing) {
      throw new NotFoundException('Bạn chưa đăng ký khoá học này');
    }

    await this.prisma.$transaction([
      this.prisma.courseEnrollment.delete({ where: { id: existing.id } }),
      this.prisma.course.update({
        where: { id: courseId },
        data: { enrollmentCount: { decrement: 1 } },
      }),
    ]);
    return { id: existing.id, courseId };
  }
}
