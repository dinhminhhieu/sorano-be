import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { buildPaginationMeta } from '../../common/dto/pagination-meta.dto';
import { CreateLessonTypeDto } from './dto/create-lesson-type.dto';
import { UpdateLessonTypeDto } from './dto/update-lesson-type.dto';

@Injectable()
export class LessonTypesService {
  constructor(private readonly prisma: PrismaService) {}

  async findPublished() {
    return this.prisma.lessonType.findMany({
      where: { status: true, isDeleted: false },
      orderBy: [{ order: 'asc' }, { name: 'asc' }],
    });
  }

  async findBySlug(slug: string) {
    const item = await this.prisma.lessonType.findUnique({ where: { slug } });
    if (!item || item.isDeleted) {
      throw new NotFoundException('Loại bài học không tồn tại');
    }
    return item;
  }

  async findAll(page = 1, limit = 20, search?: string, status?: boolean) {
    const where: Prisma.LessonTypeWhereInput = {
      isDeleted: false,
      ...(search && {
        OR: [
          { name: { contains: search, mode: 'insensitive' } },
          { slug: { contains: search, mode: 'insensitive' } },
        ],
      }),
      ...(status !== undefined && { status }),
    };

    const [items, total] = await Promise.all([
      this.prisma.lessonType.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: [{ order: 'asc' }, { createdAt: 'desc' }],
      }),
      this.prisma.lessonType.count({ where }),
    ]);
    return { items, meta: buildPaginationMeta(total, page, limit) };
  }

  async findById(id: string) {
    const item = await this.prisma.lessonType.findUnique({ where: { id } });
    if (!item || item.isDeleted) {
      throw new NotFoundException('Loại bài học không tồn tại');
    }
    return item;
  }

  async create(dto: CreateLessonTypeDto, createdBy?: string) {
    try {
      return await this.prisma.lessonType.create({
        data: { ...dto, createdBy },
      });
    } catch (err) {
      this.handleUniqueViolation(err);
      throw err;
    }
  }

  async update(id: string, dto: UpdateLessonTypeDto) {
    await this.findById(id);
    try {
      const item = await this.prisma.lessonType.update({
        where: { id },
        data: dto,
      });
      return { data: item, message: 'Cập nhật loại bài học thành công' };
    } catch (err) {
      this.handleUniqueViolation(err);
      throw err;
    }
  }

  async remove(id: string) {
    await this.findById(id);
    const item = await this.prisma.lessonType.update({
      where: { id },
      data: { isDeleted: true, deletedAt: new Date(), status: false },
    });
    return { data: item, message: 'Xoá loại bài học thành công' };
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
