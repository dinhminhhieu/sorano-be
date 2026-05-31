import { Module } from '@nestjs/common';
import { AnnouncementsAdminController } from './announcements.admin.controller';
import { AnnouncementsService } from './announcements.service';

@Module({
  controllers: [AnnouncementsAdminController],
  providers: [AnnouncementsService],
  exports: [AnnouncementsService],
})
export class AnnouncementsModule {}
