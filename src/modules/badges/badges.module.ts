import { Module } from '@nestjs/common';
import { BadgesController } from './badges.controller';
import { BadgesService } from './badges.service';
import { NotificationsModule } from '../notifications/notifications.module';
import { AnnouncementsModule } from '../announcements/announcements.module';

// CacheService đến từ RedisModule (@Global) nên không cần import ở đây.
@Module({
  imports: [NotificationsModule, AnnouncementsModule],
  controllers: [BadgesController],
  providers: [BadgesService],
})
export class BadgesModule {}
