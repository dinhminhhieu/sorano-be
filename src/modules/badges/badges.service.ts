import { Injectable } from '@nestjs/common';
import { CacheService } from '../../redis/cache.service';
import { NotificationsService } from '../notifications/notifications.service';
import { AnnouncementsService } from '../announcements/announcements.service';
import { BADGE_CACHE_TTL, badgeCacheKey } from './badge-cache';

@Injectable()
export class BadgesService {
  constructor(
    private readonly cache: CacheService,
    private readonly notifications: NotificationsService,
    private readonly announcements: AnnouncementsService,
  ) {}

  /**
   * Gộp 2 count chưa đọc (notification + announcement) vào 1 lần gọi, cache theo
   * user với TTL ngắn. Thay cho việc FE poll riêng lẻ 2 endpoint `/unread-count`
   * → còn 1 round-trip + chặn polling dày đè DB. Logic "đếm chưa đọc" vẫn nằm ở
   * service gốc (single source of truth), ở đây chỉ tổng hợp + cache.
   */
  async getBadges(userId: string): Promise<{
    notifications: number;
    announcements: number;
    total: number;
  }> {
    return this.cache.getOrSet(
      badgeCacheKey(userId),
      BADGE_CACHE_TTL,
      async () => {
        const [noti, ann] = await Promise.all([
          this.notifications.unreadCount(userId),
          this.announcements.unreadCount(userId),
        ]);
        return {
          notifications: noti.unread,
          announcements: ann.unread,
          total: noti.unread + ann.unread,
        };
      },
    );
  }
}
