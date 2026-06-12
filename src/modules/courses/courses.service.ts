import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, SkillType } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { buildPaginationMeta } from '../../common/dto/pagination-meta.dto';
import { CreateCourseDto } from './dto/create-course.dto';
import { UpdateCourseDto } from './dto/update-course.dto';

interface ListFilters {
  page?: number;
  limit?: number;
  search?: string;
  levelId?: string;
  skill?: SkillType;
  isFeatured?: boolean;
}

@Injectable()
export class CoursesService {
  constructor(private readonly prisma: PrismaService) {}

  async findPublished(filters: ListFilters) {
    return this.list({ ...filters, onlyPublished: true });
  }

  async findAll(filters: ListFilters) {
    return this.list({ ...filters, onlyPublished: false });
  }

  async findById(id: string) {
    const course = await this.prisma.course.findUnique({ where: { id } });
    if (!course || course.isDeleted) {
      throw new NotFoundException('Course không tồn tại');
    }
    return course;
  }

  async findBySlug(slug: string) {
    const course = await this.prisma.course.findUnique({
      where: { slug },
      include: {
        units: {
          where: { isDeleted: false, status: true },
          orderBy: { order: 'asc' },
          include: {
            lessons: {
              where: { isDeleted: false, status: true },
              orderBy: { order: 'asc' },
              select: {
                id: true,
                title: true,
                slug: true,
                type: true,
                duration: true,
                isPreview: true,
                isLocked: true,
                order: true,
              },
            },
          },
        },
      },
    });
    if (!course || course.isDeleted || !course.isPublished) {
      throw new NotFoundException('Course không tồn tại');
    }
    return course;
  }

  async create(dto: CreateCourseDto, createdBy?: string) {
    if (dto.levelId) await this.ensureLevelExists(dto.levelId);

    try {
      return await this.prisma.course.create({
        data: {
          ...dto,
          publishedAt: dto.isPublished ? new Date() : null,
          createdBy,
        },
      });
    } catch (err) {
      this.handleUniqueViolation(err);
      throw err;
    }
  }

  async update(id: string, dto: UpdateCourseDto) {
    const existing = await this.findById(id);
    if (dto.levelId) await this.ensureLevelExists(dto.levelId);

    const data: Prisma.CourseUpdateInput = { ...dto };

    // Sync publishedAt khi flip isPublished
    if (dto.isPublished === true && !existing.isPublished) {
      data.publishedAt = new Date();
    } else if (dto.isPublished === false) {
      data.publishedAt = null;
    }

    try {
      return await this.prisma.course.update({ where: { id }, data });
    } catch (err) {
      this.handleUniqueViolation(err);
      throw err;
    }
  }

  async remove(id: string) {
    await this.findById(id);
    return this.prisma.course.update({
      where: { id },
      data: {
        isDeleted: true,
        deletedAt: new Date(),
        status: false,
        isPublished: false,
      },
    });
  }

  private async list(filters: ListFilters & { onlyPublished: boolean }) {
    const {
      page = 1,
      limit = 20,
      search,
      levelId,
      skill,
      isFeatured,
      onlyPublished,
    } = filters;

    const where: Prisma.CourseWhereInput = {
      isDeleted: false,
      ...(onlyPublished ? { isPublished: true, status: true } : {}),
      ...(levelId && { levelId }),
      ...(skill && { skill }),
      ...(isFeatured != null && { isFeatured }),
      ...(search && {
        OR: [
          { title: { contains: search, mode: 'insensitive' } },
          { slug: { contains: search, mode: 'insensitive' } },
          { subtitle: { contains: search, mode: 'insensitive' } },
        ],
      }),
    };

    const [items, total] = await Promise.all([
      this.prisma.course.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: [
          { isFeatured: 'desc' },
          { order: 'asc' },
          { createdAt: 'desc' },
        ],
      }),
      this.prisma.course.count({ where }),
    ]);
    return { items, meta: buildPaginationMeta(total, page, limit) };
  }

  private async ensureLevelExists(levelId: string) {
    const level = await this.prisma.level.findUnique({
      where: { id: levelId },
      select: { id: true, isDeleted: true },
    });
    if (!level || level.isDeleted) {
      throw new BadRequestException('Level không tồn tại');
    }
  }

  private handleUniqueViolation(err: unknown): void {
    if (
      err instanceof Prisma.PrismaClientKnownRequestError &&
      err.code === 'P2002'
    ) {
      const target = (err.meta?.target as string[] | undefined)?.join(', ');
      throw new ConflictException(
        target?.includes('slug')
          ? 'Slug đã tồn tại'
          : `Giá trị trùng lặp: ${target ?? 'unknown'}`,
      );
    }
  }
}
