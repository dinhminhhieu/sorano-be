import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { CacheService } from '../../redis/cache.service';
import { buildPaginationMeta } from '../../common/dto/pagination-meta.dto';
import { CreateAnnouncementDto } from './dto/create-announcement.dto';
import { UpdateAnnouncementDto } from './dto/update-announcement.dto';
import { badgeCacheKey } from '../badges/badge-cache';

const CACHE_NS = 'cache:announcements';
const CACHE_TTL = 3600;
// Danh sách client phụ thuộc cửa sổ thời gian → cache ngắn.
const CLIENT_CACHE_TTL = 60;

// Hệ thống chưa có khái niệm "premium" trên User → coi mọi user là non-premium,
// chỉ hiển thị announcement audience 'all'/'free' (hoặc null). Khi thêm gói premium
// sẽ truyền user vào và mở rộng điều kiện này.
const CLIENT_AUDIENCE: Prisma.AnnouncementWhereInput = {
  OR: [{ audience: null }, { audience: { in: ['all', 'free'] } }],
};

function activeWindow(now: Date): Prisma.AnnouncementWhereInput[] {
  return [
    { OR: [{ startAt: null }, { startAt: { lte: now } }] },
    { OR: [{ endAt: null }, { endAt: { gte: now } }] },
  ];
}

@Injectable()
export class AnnouncementsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cache: CacheService,
  ) {}

  async findAll(
    page = 1,
    limit = 20,
    search?: string,
    type?: string,
    audience?: string,
    isActive?: boolean,
  ) {
    const key = `${CACHE_NS}:list:${page}:${limit}:${search ?? ''}:${type ?? ''}:${audience ?? ''}:${isActive ?? ''}`;
    return this.cache.getOrSet(key, CACHE_TTL, async () => {
      const where: Prisma.AnnouncementWhereInput = {
        ...(search
          ? {
              OR: [
                { title: { contains: search, mode: 'insensitive' } },
                { content: { contains: search, mode: 'insensitive' } },
              ],
            }
          : {}),
        ...(type ? { type } : {}),
        ...(audience ? { audience } : {}),
        ...(isActive !== undefined ? { isActive } : {}),
      };

      const [items, total] = await Promise.all([
        this.prisma.announcement.findMany({
          where,
          skip: (page - 1) * limit,
          take: limit,
          orderBy: [{ isPinned: 'desc' }, { createdAt: 'desc' }],
        }),
        this.prisma.announcement.count({ where }),
      ]);
      return { items, meta: buildPaginationMeta(total, page, limit) };
    });
  }

  async findById(id: string) {
    return this.cache.getOrSet(
      `${CACHE_NS}:byId:${id}`,
      CACHE_TTL,
      async () => {
        const a = await this.prisma.announcement.findUnique({ where: { id } });
        if (!a) {
          throw new NotFoundException('Announcement không tồn tại');
        }
        return a;
      },
    );
  }

  async create(dto: CreateAnnouncementDto, createdBy?: string) {
    const created = await this.prisma.announcement.create({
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

  async update(id: string, dto: UpdateAnnouncementDto) {
    await this.findById(id);
    const updated = await this.prisma.announcement.update({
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

  // Hard delete — announcement không có flag isDeleted trong schema
  async remove(id: string) {
    await this.findById(id);
    const removed = await this.prisma.announcement.delete({ where: { id } });
    await this.invalidate();
    return removed;
  }

  /**
   * [CLIENT] Thông báo đang hiển thị cho user: active, trong cửa sổ thời gian,
   * audience không phải 'premium'. Pin lên đầu, mới nhất trước. Kèm `isRead`.
   */
  async findActiveForClient(userId: string, page = 1, limit = 20) {
    const { items, meta } = await this.getActivePage(page, limit);
    const readSet = await this.readSet(
      userId,
      items.map((a) => a.id),
    );
    return {
      items: items.map((a) => ({ ...a, isRead: readSet.has(a.id) })),
      meta,
    };
  }

  // Trang danh sách active (user-agnostic) — cache chung để giảm tải DB.
  // `isRead` được merge riêng theo user nên không nằm trong cache.
  private getActivePage(page: number, limit: number) {
    return this.cache.getOrSet(
      `${CACHE_NS}:client:list:${page}:${limit}`,
      CLIENT_CACHE_TTL,
      async () => {
        const where: Prisma.AnnouncementWhereInput = {
          isActive: true,
          AND: [CLIENT_AUDIENCE, ...activeWindow(new Date())],
        };

        const [items, total] = await Promise.all([
          this.prisma.announcement.findMany({
            where,
            skip: (page - 1) * limit,
            take: limit,
            orderBy: [{ isPinned: 'desc' }, { createdAt: 'desc' }],
          }),
          this.prisma.announcement.count({ where }),
        ]);
        return { items, meta: buildPaginationMeta(total, page, limit) };
      },
    );
  }

  /** [CLIENT] Chi tiết 1 thông báo nếu đang hiển thị cho user. Kèm `isRead`. */
  async findActiveById(userId: string, id: string) {
    const a = await this.prisma.announcement.findFirst({
      where: {
        id,
        isActive: true,
        AND: [CLIENT_AUDIENCE, ...activeWindow(new Date())],
      },
    });
    if (!a) {
      throw new NotFoundException('Announcement không tồn tại');
    }
    const readSet = await this.readSet(userId, [a.id]);
    return { ...a, isRead: readSet.has(a.id) };
  }

  /** [CLIENT] Số thông báo đang hiển thị mà user CHƯA đọc (badge). */
  async unreadCount(userId: string) {
    const unread = await this.prisma.announcement.count({
      where: {
        isActive: true,
        AND: [CLIENT_AUDIENCE, ...activeWindow(new Date())],
        reads: { none: { userId } },
      },
    });
    return { unread };
  }

  /** [CLIENT] Đánh dấu 1 thông báo đã đọc, trả về số chưa đọc còn lại. */
  async markRead(userId: string, id: string) {
    // Chỉ cho đánh dấu thông báo đang hiển thị (ném 404 nếu không).
    await this.findActiveById(userId, id);
    await this.prisma.announcementRead.upsert({
      where: { userId_announcementId: { userId, announcementId: id } },
      create: { userId, announcementId: id },
      update: {},
    });
    await this.cache.del(badgeCacheKey(userId));
    return this.unreadCount(userId);
  }

  // Tập announcementId mà user đã đọc trong danh sách cho trước.
  private async readSet(
    userId: string,
    announcementIds: string[],
  ): Promise<Set<string>> {
    if (announcementIds.length === 0) return new Set();
    const reads = await this.prisma.announcementRead.findMany({
      where: { userId, announcementId: { in: announcementIds } },
      select: { announcementId: true },
    });
    return new Set(reads.map((r) => r.announcementId));
  }

  private async invalidate(): Promise<void> {
    await this.cache.delByPattern(`${CACHE_NS}:*`);
  }
}
