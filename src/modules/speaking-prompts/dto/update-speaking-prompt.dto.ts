import { PartialType } from '@nestjs/swagger';
import { CreateSpeakingPromptDto } from './create-speaking-prompt.dto';

export class UpdateSpeakingPromptDto extends PartialType(
  CreateSpeakingPromptDto,
) {}
