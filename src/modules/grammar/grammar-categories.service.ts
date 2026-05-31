import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { buildPaginationMeta } from '../../common/dto/pagination-meta.dto';
import { CreateGrammarCategoryDto } from './dto/create-grammar-category.dto';
import { UpdateGrammarCategoryDto } from './dto/update-grammar-category.dto';

@Injectable()
export class GrammarCategoriesService {
  constructor(private readonly prisma: PrismaService) {}

  // CLIENT: chỉ category đang bật và chưa xoá
  async findPublished() {
    return this.prisma.grammarCategory.findMany({
      where: { status: true, isDeleted: false },
      orderBy: [{ order: 'asc' }, { name: 'asc' }],
    });
  }

  async findBySlug(slug: string) {
    const category = await this.prisma.grammarCategory.findUnique({
      where: { slug },
    });
    if (!category || category.isDeleted) {
      throw new NotFoundException('Grammar category không tồn tại');
    }
    return category;
  }

  // ADMIN: toàn bộ category
  async findAll(page = 1, limit = 20, search?: string) {
    const where: Prisma.GrammarCategoryWhereInput = search
      ? {
          OR: [
            { name: { contains: search, mode: 'insensitive' } },
            { slug: { contains: search, mode: 'insensitive' } },
          ],
        }
      : {};

    const [items, total] = await Promise.all([
      this.prisma.grammarCategory.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: [{ order: 'asc' }, { createdAt: 'desc' }],
      }),
      this.prisma.grammarCategory.count({ where }),
    ]);
    return { items, meta: buildPaginationMeta(total, page, limit) };
  }

  async findById(id: string) {
    const category = await this.prisma.grammarCategory.findUnique({
      where: { id },
    });
    if (!category || category.isDeleted) {
      throw new NotFoundException('Grammar category không tồn tại');
    }
    return category;
  }

  async create(dto: CreateGrammarCategoryDto, createdBy?: string) {
    try {
      return await this.prisma.grammarCategory.create({
        data: { ...dto, createdBy },
      });
    } catch (err) {
      this.handleUniqueViolation(err);
      throw err;
    }
  }

  async update(id: string, dto: UpdateGrammarCategoryDto) {
    await this.findById(id);
    try {
      return await this.prisma.grammarCategory.update({
        where: { id },
        data: dto,
      });
    } catch (err) {
      this.handleUniqueViolation(err);
      throw err;
    }
  }

  // Soft delete
  async remove(id: string) {
    await this.findById(id);
    return this.prisma.grammarCategory.update({
      where: { id },
      data: { isDeleted: true, deletedAt: new Date(), status: false },
    });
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
