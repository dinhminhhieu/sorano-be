import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { CacheService } from '../../redis/cache.service';
import { buildPaginationMeta } from '../../common/dto/pagination-meta.dto';
import { badgeCacheKey } from '../badges/badge-cache';

@Injectable()
export class NotificationsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cache: CacheService,
  ) {}

  /** Danh sách thông báo của user, mới nhất trước. Lọc theo `isRead` optional. */
  async findMy(userId: string, page = 1, limit = 20, isRead?: boolean) {
    const where: Prisma.NotificationWhereInput = {
      userId,
      ...(isRead !== undefined ? { isRead } : {}),
    };

    const [items, total] = await Promise.all([
      this.prisma.notification.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.notification.count({ where }),
    ]);
    return { items, meta: buildPaginationMeta(total, page, limit) };
  }

  /** Số thông báo chưa đọc (cho badge). */
  async unreadCount(userId: string) {
    const unread = await this.prisma.notification.count({
      where: { userId, isRead: false },
    });
    return { unread };
  }

  /** Đánh dấu 1 thông báo đã đọc, trả về số chưa đọc còn lại. */
  async markRead(userId: string, id: string) {
    const noti = await this.prisma.notification.findFirst({
      where: { id, userId },
    });
    if (!noti) {
      throw new NotFoundException('Thông báo không tồn tại');
    }
    if (!noti.isRead) {
      await this.prisma.notification.update({
        where: { id },
        data: { isRead: true, readAt: new Date() },
      });
      await this.cache.del(badgeCacheKey(userId));
    }
    return this.unreadCount(userId);
  }

  /** Đánh dấu tất cả đã đọc. */
  async markAllRead(userId: string) {
    await this.prisma.notification.updateMany({
      where: { userId, isRead: false },
      data: { isRead: true, readAt: new Date() },
    });
    await this.cache.del(badgeCacheKey(userId));
    return { unread: 0 };
  }
}
