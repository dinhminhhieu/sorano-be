import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { CacheService } from '../../redis/cache.service';
import { buildPaginationMeta } from '../../common/dto/pagination-meta.dto';
import { CreateBannerDto } from './dto/create-banner.dto';
import { UpdateBannerDto } from './dto/update-banner.dto';

const CACHE_NS = 'cache:banners';
const CACHE_TTL = 3600;
// Danh sách client phụ thuộc cửa sổ thời gian (startAt/endAt) → cache ngắn để
// banner lên/xuống lịch trễ tối đa ~1 phút.
const CLIENT_CACHE_TTL = 60;

@Injectable()
export class BannersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cache: CacheService,
  ) {}

  async findAll(
    page = 1,
    limit = 20,
    search?: string,
    position?: string,
    isActive?: boolean,
  ) {
    const key = `${CACHE_NS}:list:${page}:${limit}:${search ?? ''}:${position ?? ''}:${isActive ?? ''}`;
    return this.cache.getOrSet(key, CACHE_TTL, async () => {
      const where: Prisma.BannerWhereInput = {
        isDeleted: false,
        ...(search ? { title: { contains: search, mode: 'insensitive' } } : {}),
        ...(position ? { position } : {}),
        ...(isActive !== undefined ? { isActive } : {}),
      };

      const [items, total] = await Promise.all([
        this.prisma.banner.findMany({
          where,
          skip: (page - 1) * limit,
          take: limit,
          orderBy: [{ order: 'asc' }, { createdAt: 'desc' }],
        }),
        this.prisma.banner.count({ where }),
      ]);
      return { items, meta: buildPaginationMeta(total, page, limit) };
    });
  }

  async findById(id: string) {
    return this.cache.getOrSet(
      `${CACHE_NS}:byId:${id}`,
      CACHE_TTL,
      async () => {
        const banner = await this.prisma.banner.findUnique({ where: { id } });
        if (!banner || banner.isDeleted) {
          throw new NotFoundException('Banner không tồn tại');
        }
        return banner;
      },
    );
  }

  async create(dto: CreateBannerDto, createdBy?: string) {
    const created = await this.prisma.banner.create({
      data: {
        ...dto,
        startAt: dto.startAt ? new Date(dto.startAt) : undefined,
        endAt: dto.endAt ? new Date(dto.endAt) : undefined,
        createdBy,
      },
    });
    await this.invalidate();
    return created;
  }

  async update(id: string, dto: UpdateBannerDto) {
    await this.findById(id);
    const updated = await this.prisma.banner.update({
      where: { id },
      data: {
        ...dto,
        startAt: dto.startAt ? new Date(dto.startAt) : undefined,
        endAt: dto.endAt ? new Date(dto.endAt) : undefined,
      },
    });
    await this.invalidate();
    return updated;
  }

  // Soft delete
  async remove(id: string) {
    await this.findById(id);
    const removed = await this.prisma.banner.update({
      where: { id },
      data: { isDeleted: true, deletedAt: new Date(), isActive: false },
    });
    await this.invalidate();
    return removed;
  }

  /**
   * [CLIENT] Banner đang hiển thị: active, chưa xoá, trong cửa sổ thời gian.
   * Sắp theo `order` tăng dần.
   */
  async findActive(position?: string) {
    return this.cache.getOrSet(
      `${CACHE_NS}:client:active:${position ?? ''}`,
      CLIENT_CACHE_TTL,
      async () => {
        const now = new Date();
        return this.prisma.banner.findMany({
          where: {
            isDeleted: false,
            isActive: true,
            ...(position ? { position } : {}),
            AND: [
              { OR: [{ startAt: null }, { startAt: { lte: now } }] },
              { OR: [{ endAt: null }, { endAt: { gte: now } }] },
            ],
          },
          orderBy: [{ order: 'asc' }, { createdAt: 'desc' }],
        });
      },
    );
  }

  // [CLIENT] Ghi nhận lượt xem/click.
  async incrementView(id: string) {
    return this.bumpCounter(id, 'view');
  }

  async incrementClick(id: string) {
    return this.bumpCounter(id, 'click');
  }

  // Tăng counter atomic. KHÔNG invalidate cache: counter mang tính analytics,
  // chấp nhận trễ theo TTL để tránh thrash cache khi lưu lượng view/click lớn.
  private async bumpCounter(id: string, kind: 'view' | 'click') {
    try {
      return await this.prisma.banner.update({
        where: { id },
        data:
          kind === 'view'
            ? { viewCount: { increment: 1 } }
            : { clickCount: { increment: 1 } },
        select: { viewCount: true, clickCount: true },
      });
    } catch (err) {
      if (
        err instanceof Prisma.PrismaClientKnownRequestError &&
        err.code === 'P2025'
      ) {
        throw new NotFoundException('Banner không tồn tại');
      }
      throw err;
    }
  }

  private async invalidate(): Promise<void> {
    await this.cache.delByPattern(`${CACHE_NS}:*`);
  }
}
