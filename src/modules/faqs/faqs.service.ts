import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { CacheService } from '../../redis/cache.service';
import { buildPaginationMeta } from '../../common/dto/pagination-meta.dto';
import { CreateFaqDto } from './dto/create-faq.dto';
import { UpdateFaqDto } from './dto/update-faq.dto';

const CACHE_NS = 'cache:faqs';
const CACHE_TTL = 3600;

@Injectable()
export class FaqsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cache: CacheService,
  ) {}

  async findAll(
    page = 1,
    limit = 50,
    search?: string,
    category?: string,
    isActive?: boolean,
  ) {
    const key = `${CACHE_NS}:list:${page}:${limit}:${search ?? ''}:${category ?? ''}:${isActive ?? ''}`;
    return this.cache.getOrSet(key, CACHE_TTL, async () => {
      const where: Prisma.FAQWhereInput = {
        isDeleted: false,
        ...(search
          ? {
              OR: [
                { question: { contains: search, mode: 'insensitive' } },
                { answer: { contains: search, mode: 'insensitive' } },
              ],
            }
          : {}),
        ...(category ? { category } : {}),
        ...(isActive !== undefined ? { isActive } : {}),
      };

      const [items, total] = await Promise.all([
        this.prisma.fAQ.findMany({
          where,
          skip: (page - 1) * limit,
          take: limit,
          orderBy: [{ category: 'asc' }, { order: 'asc' }],
        }),
        this.prisma.fAQ.count({ where }),
      ]);
      return { items, meta: buildPaginationMeta(total, page, limit) };
    });
  }

  async findById(id: string) {
    return this.cache.getOrSet(
      `${CACHE_NS}:byId:${id}`,
      CACHE_TTL,
      async () => {
        const faq = await this.prisma.fAQ.findUnique({ where: { id } });
        if (!faq || faq.isDeleted) {
          throw new NotFoundException('FAQ không tồn tại');
        }
        return faq;
      },
    );
  }

  async create(dto: CreateFaqDto, createdBy?: string) {
    const created = await this.prisma.fAQ.create({
      data: { ...dto, createdBy },
    });
    await this.invalidate();
    return created;
  }

  async update(id: string, dto: UpdateFaqDto) {
    await this.findById(id);
    const updated = await this.prisma.fAQ.update({
      where: { id },
      data: dto,
    });
    await this.invalidate();
    return updated;
  }

  // Soft delete
  async remove(id: string) {
    await this.findById(id);
    const removed = await this.prisma.fAQ.update({
      where: { id },
      data: { isDeleted: true, deletedAt: new Date(), isActive: false },
    });
    await this.invalidate();
    return removed;
  }

  private async invalidate(): Promise<void> {
    await this.cache.delByPattern(`${CACHE_NS}:*`);
  }
}
