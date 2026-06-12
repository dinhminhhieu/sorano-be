import { Module } from '@nestjs/common';
import { AudioSubmissionsController } from './audio-submissions.controller';
import { AudioSubmissionsAdminController } from './audio-submissions.admin.controller';
import { AudioSubmissionsService } from './audio-submissions.service';

@Module({
  controllers: [AudioSubmissionsController, AudioSubmissionsAdminController],
  providers: [AudioSubmissionsService],
  exports: [AudioSubmissionsService],
})
export class AudioSubmissionsModule {}
