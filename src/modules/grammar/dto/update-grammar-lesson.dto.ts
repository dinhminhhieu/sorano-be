import { PartialType } from '@nestjs/swagger';
import { CreateGrammarLessonDto } from './create-grammar-lesson.dto';

export class UpdateGrammarLessonDto extends PartialType(
  CreateGrammarLessonDto,
) {}
