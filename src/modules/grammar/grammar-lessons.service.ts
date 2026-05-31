import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { buildPaginationMeta } from '../../common/dto/pagination-meta.dto';
import { CreateGrammarLessonDto } from './dto/create-grammar-lesson.dto';
import { UpdateGrammarLessonDto } from './dto/update-grammar-lesson.dto';

@Injectable()
export class GrammarLessonsService {
  constructor(private readonly prisma: PrismaService) {}

  // CLIENT: chỉ lesson đang bật và chưa xoá
  async findPublished(categoryId?: string, levelId?: string) {
    return this.prisma.grammarLesson.findMany({
      where: {
        status: true,
        isDeleted: false,
        ...(categoryId ? { categoryId } : {}),
        ...(levelId ? { levelId } : {}),
      },
      orderBy: [{ order: 'asc' }, { title: 'asc' }],
    });
  }

  async findBySlug(slug: string) {
    const lesson = await this.prisma.grammarLesson.findUnique({
      where: { slug },
    });
    if (!lesson || lesson.isDeleted) {
      throw new NotFoundException('Grammar lesson không tồn tại');
    }
    return lesson;
  }

  // ADMIN: toàn bộ lesson
  async findAll(
    page = 1,
    limit = 20,
    search?: string,
    categoryId?: string,
    levelId?: string,
  ) {
    const where: Prisma.GrammarLessonWhereInput = {
      ...(search
        ? {
            OR: [
              { title: { contains: search, mode: 'insensitive' } },
              { slug: { contains: search, mode: 'insensitive' } },
            ],
          }
        : {}),
      ...(categoryId ? { categoryId } : {}),
      ...(levelId ? { levelId } : {}),
    };

    const [items, total] = await Promise.all([
      this.prisma.grammarLesson.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: [{ order: 'asc' }, { createdAt: 'desc' }],
      }),
      this.prisma.grammarLesson.count({ where }),
    ]);
    return { items, meta: buildPaginationMeta(total, page, limit) };
  }

  async findById(id: string) {
    const lesson = await this.prisma.grammarLesson.findUnique({
      where: { id },
    });
    if (!lesson || lesson.isDeleted) {
      throw new NotFoundException('Grammar lesson không tồn tại');
    }
    return lesson;
  }

  async create(dto: CreateGrammarLessonDto, createdBy?: string) {
    await this.assertCategoryExists(dto.categoryId);
    try {
      return await this.prisma.grammarLesson.create({
        data: {
          ...dto,
          examples: dto.examples as Prisma.InputJsonValue | undefined,
          createdBy,
        },
      });
    } catch (err) {
      this.handleUniqueViolation(err);
      throw err;
    }
  }

  async update(id: string, dto: UpdateGrammarLessonDto) {
    await this.findById(id);
    if (dto.categoryId) {
      await this.assertCategoryExists(dto.categoryId);
    }
    try {
      return await this.prisma.grammarLesson.update({
        where: { id },
        data: {
          ...dto,
          examples: dto.examples as Prisma.InputJsonValue | undefined,
        },
      });
    } catch (err) {
      this.handleUniqueViolation(err);
      throw err;
    }
  }

  // Soft delete
  async remove(id: string) {
    await this.findById(id);
    return this.prisma.grammarLesson.update({
      where: { id },
      data: { isDeleted: true, deletedAt: new Date(), status: false },
    });
  }

  private async assertCategoryExists(categoryId: string) {
    const category = await this.prisma.grammarCategory.findUnique({
      where: { id: categoryId },
    });
    if (!category || category.isDeleted) {
      throw new BadRequestException('categoryId không hợp lệ');
    }
  }

  private handleUniqueViolation(err: unknown): never | void {
    if (
      err instanceof Prisma.PrismaClientKnownRequestError &&
      err.code === 'P2002'
    ) {
      const target = (err.meta?.target as string[] | undefined)?.join(', ');
      throw new ConflictException(
        `Giá trị trùng lặp cho trường: ${target ?? 'unknown'}`,
      );
    }
  }
}
