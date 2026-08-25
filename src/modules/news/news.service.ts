import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { CacheService } from '../../redis/cache.service';
import { buildPaginationMeta } from '../../common/dto/pagination-meta.dto';
import { CreateNewsDto } from './dto/create-news.dto';
import { UpdateNewsDto } from './dto/update-news.dto';

const CACHE_NS = 'cache:news';
const CACHE_TTL = 3600;
// Danh sách client phụ thuộc `publishedAt <= now` → cache ngắn để bài lên lịch
// xuất hiện trễ tối đa ~1 phút.
const CLIENT_CACHE_TTL = 60;
// Trần số bài trả cho client (danh sách mobile không phân trang).
const CLIENT_LIMIT = 50;

@Injectable()
export class NewsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cache: CacheService,
  ) {}

  async findAll(
    page = 1,
    limit = 20,
    search?: string,
    category?: string,
    isActive?: boolean,
  ) {
    const key = `${CACHE_NS}:list:${page}:${limit}:${search ?? ''}:${category ?? ''}:${isActive ?? ''}`;
    return this.cache.getOrSet(key, CACHE_TTL, async () => {
      const where: Prisma.NewsWhereInput = {
        isDeleted: false,
        ...(search
          ? {
              OR: [
                { title: { contains: search, mode: 'insensitive' } },
                { summary: { contains: search, mode: 'insensitive' } },
              ],
            }
          : {}),
        ...(category ? { category } : {}),
        ...(isActive !== undefined ? { isActive } : {}),
      };

      const [items, total] = await Promise.all([
        this.prisma.news.findMany({
          where,
          skip: (page - 1) * limit,
          take: limit,
          orderBy: [{ publishedAt: 'desc' }, { createdAt: 'desc' }],
        }),
        this.prisma.news.count({ where }),
      ]);
      return { items, meta: buildPaginationMeta(total, page, limit) };
    });
  }

  async findById(id: string) {
    return this.cache.getOrSet(`${CACHE_NS}:byId:${id}`, CACHE_TTL, async () => {
      const news = await this.prisma.news.findUnique({ where: { id } });
      if (!news || news.isDeleted) {
        throw new NotFoundException('Tin tức không tồn tại');
      }
      return news;
    });
  }

  async create(dto: CreateNewsDto, createdBy?: string) {
    const created = await this.prisma.news.create({
      data: {
        ...dto,
        publishedAt: dto.publishedAt ? new Date(dto.publishedAt) : undefined,
        createdBy,
      },
    });
    await this.invalidate();
    return created;
  }

  async update(id: string, dto: UpdateNewsDto) {
    await this.findById(id);
    const updated = await this.prisma.news.update({
      where: { id },
      data: {
        ...dto,
        publishedAt: dto.publishedAt ? new Date(dto.publishedAt) : undefined,
      },
    });
    await this.invalidate();
    return updated;
  }

  // Soft delete
  async remove(id: string) {
    await this.findById(id);
    const removed = await this.prisma.news.update({
      where: { id },
      data: { isDeleted: true, deletedAt: new Date(), isActive: false },
    });
    await this.invalidate();
    return removed;
  }

  /**
   * [CLIENT] Danh sách tin tức đang hiển thị: active, chưa xoá, đã tới thời
   * điểm publish. Mới nhất trước. Trả mảng (không phân trang), tối đa CLIENT_LIMIT.
   */
  async findActive(category?: string) {
    return this.cache.getOrSet(
      `${CACHE_NS}:client:active:${category ?? ''}`,
      CLIENT_CACHE_TTL,
      async () => {
        return this.prisma.news.findMany({
          where: {
            isDeleted: false,
            isActive: true,
            publishedAt: { lte: new Date() },
            ...(category ? { category } : {}),
          },
          orderBy: { publishedAt: 'desc' },
          take: CLIENT_LIMIT,
        });
      },
    );
  }

  /**
   * [CLIENT] Chi tiết 1 tin nếu đang hiển thị. Tăng viewCount mỗi lượt xem.
   */
  async findActiveById(id: string) {
    const news = await this.prisma.news.findFirst({
      where: {
        id,
        isDeleted: false,
        isActive: true,
        publishedAt: { lte: new Date() },
      },
    });
    if (!news) {
      throw new NotFoundException('Tin tức không tồn tại');
    }
    // Ghi nhận lượt xem (không invalidate cache: analytics, chấp nhận trễ TTL).
    return this.prisma.news.update({
      where: { id },
      data: { viewCount: { increment: 1 } },
    });
  }

  private async invalidate(): Promise<void> {
    await this.cache.delByPattern(`${CACHE_NS}:*`);
  }
}
