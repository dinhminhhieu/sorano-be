import { Module } from '@nestjs/common';
import { WritingPromptsController } from './writing-prompts.controller';
import { WritingPromptsAdminController } from './writing-prompts.admin.controller';
import { WritingPromptsService } from './writing-prompts.service';

@Module({
  controllers: [WritingPromptsController, WritingPromptsAdminController],
  providers: [WritingPromptsService],
  exports: [WritingPromptsService],
})
export class WritingPromptsModule {}
