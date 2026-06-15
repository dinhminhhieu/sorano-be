import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { buildPaginationMeta } from '../../common/dto/pagination-meta.dto';
import { REF_SELECT } from '../../common/dto/reference.dto';
import { CreateLessonDto } from './dto/create-lesson.dto';
import { UpdateLessonDto } from './dto/update-lesson.dto';

interface ListFilters {
  unitId?: string;
  typeId?: string;
  skillId?: string;
  search?: string;
  page?: number;
  limit?: number;
}

const LESSON_REF_INCLUDE = {
  type: { select: REF_SELECT },
  skill: { select: REF_SELECT },
} satisfies Prisma.LessonInclude;

@Injectable()
export class LessonsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(filters: ListFilters & { onlyPublished?: boolean }) {
    const {
      unitId,
      typeId,
      skillId,
      search,
      page = 1,
      limit = 50,
      onlyPublished,
    } = filters;
    const where: Prisma.LessonWhereInput = {
      isDeleted: false,
      ...(onlyPublished && { status: true }),
      ...(unitId && { unitId }),
      ...(typeId && { typeId }),
      ...(skillId && { skillId }),
      ...(search && {
        OR: [
          { title: { contains: search, mode: 'insensitive' } },
          { slug: { contains: search, mode: 'insensitive' } },
          { description: { contains: search, mode: 'insensitive' } },
        ],
      }),
    };
    const [items, total] = await Promise.all([
      this.prisma.lesson.findMany({
        where,
        include: LESSON_REF_INCLUDE,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: [{ unitId: 'asc' }, { order: 'asc' }],
      }),
      this.prisma.lesson.count({ where }),
    ]);
    return { items, meta: buildPaginationMeta(total, page, limit) };
  }

  async findById(id: string) {
    const lesson = await this.prisma.lesson.findUnique({
      where: { id },
      include: {
        ...LESSON_REF_INCLUDE,
        lessonResources: { orderBy: { order: 'asc' } },
      },
    });
    if (!lesson || lesson.isDeleted) {
      throw new NotFoundException('Lesson không tồn tại');
    }
    return lesson;
  }

  async create(dto: CreateLessonDto, createdBy?: string) {
    const unit = await this.ensureUnitExists(dto.unitId);

    return this.prisma.$transaction(async (tx) => {
      try {
        const lesson = await tx.lesson.create({
          data: { ...dto, createdBy },
        });
        // Sync counter Course.totalLessons (đi qua unit.courseId)
        await tx.course.update({
          where: { id: unit.courseId },
          data: {
            totalLessons: { increment: 1 },
            durationMinutes: dto.duration
              ? { increment: Math.ceil(dto.duration / 60) }
              : undefined,
          },
        });
        return lesson;
      } catch (err) {
        this.handleUniqueViolation(err);
        throw err;
      }
    });
  }

  async update(id: string, dto: UpdateLessonDto) {
    await this.findById(id);
    try {
      return await this.prisma.lesson.update({ where: { id }, data: dto });
    } catch (err) {
      this.handleUniqueViolation(err);
      throw err;
    }
  }

  async remove(id: string) {
    const lesson = await this.findById(id);
    const unit = await this.prisma.unit.findUnique({
      where: { id: lesson.unitId },
      select: { courseId: true },
    });
    if (!unit) throw new BadRequestException('Unit của lesson không tồn tại');

    return this.prisma.$transaction(async (tx) => {
      const removed = await tx.lesson.update({
        where: { id },
        data: { isDeleted: true, deletedAt: new Date(), status: false },
      });
      await tx.course.update({
        where: { id: unit.courseId },
        data: {
          totalLessons: { decrement: 1 },
          durationMinutes: lesson.duration
            ? { decrement: Math.ceil(lesson.duration / 60) }
            : undefined,
        },
      });
      return removed;
    });
  }

  private async ensureUnitExists(unitId: string) {
    const unit = await this.prisma.unit.findUnique({
      where: { id: unitId },
      select: { id: true, courseId: true, isDeleted: true },
    });
    if (!unit || unit.isDeleted) {
      throw new BadRequestException('Unit không tồn tại');
    }
    return unit;
  }

  private handleUniqueViolation(err: unknown): void {
    if (
      err instanceof Prisma.PrismaClientKnownRequestError &&
      err.code === 'P2002'
    ) {
      const target = (err.meta?.target as string[] | undefined)?.join(', ');
      throw new ConflictException(
        target?.includes('slug')
          ? 'Slug đã tồn tại trong unit này'
          : target?.includes('order')
            ? 'Order đã tồn tại trong unit này'
            : `Giá trị trùng lặp: ${target ?? 'unknown'}`,
      );
    }
  }
}
