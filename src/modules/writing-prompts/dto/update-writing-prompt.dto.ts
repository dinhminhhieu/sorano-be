import { PartialType } from '@nestjs/swagger';
import { CreateWritingPromptDto } from './create-writing-prompt.dto';

export class UpdateWritingPromptDto extends PartialType(
  CreateWritingPromptDto,
) {}
