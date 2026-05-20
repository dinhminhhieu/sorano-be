import { Module } from '@nestjs/common';
import { TopicsController } from './topics.controller';
import { TopicsAdminController } from './topics.admin.controller';
import { TopicsService } from './topics.service';

@Module({
  controllers: [TopicsController, TopicsAdminController],
  providers: [TopicsService],
  exports: [TopicsService],
})
export class TopicsModule {}
