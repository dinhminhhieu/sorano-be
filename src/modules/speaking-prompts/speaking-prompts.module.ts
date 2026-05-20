import { Module } from '@nestjs/common';
import { SpeakingPromptsController } from './speaking-prompts.controller';
import { SpeakingPromptsAdminController } from './speaking-prompts.admin.controller';
import { SpeakingPromptsService } from './speaking-prompts.service';

@Module({
  controllers: [SpeakingPromptsController, SpeakingPromptsAdminController],
  providers: [SpeakingPromptsService],
  exports: [SpeakingPromptsService],
})
export class SpeakingPromptsModule {}
