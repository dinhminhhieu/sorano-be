import { Module } from '@nestjs/common';
import { GradingSessionsController } from './grading-sessions.controller';
import { GradingSessionsAdminController } from './grading-sessions.admin.controller';
import { GradingSessionsService } from './grading-sessions.service';

@Module({
  controllers: [GradingSessionsController, GradingSessionsAdminController],
  providers: [GradingSessionsService],
  exports: [GradingSessionsService],
})
export class GradingSessionsModule {}
