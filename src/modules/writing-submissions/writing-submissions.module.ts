import { Module } from '@nestjs/common';
import { WritingSubmissionsController } from './writing-submissions.controller';
import { WritingSubmissionsAdminController } from './writing-submissions.admin.controller';
import { WritingSubmissionsService } from './writing-submissions.service';

@Module({
  controllers: [
    WritingSubmissionsController,
    WritingSubmissionsAdminController,
  ],
  providers: [WritingSubmissionsService],
  exports: [WritingSubmissionsService],
})
export class WritingSubmissionsModule {}
