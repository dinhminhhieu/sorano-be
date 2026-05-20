import { PartialType } from '@nestjs/swagger';
import { CreateGrammarCategoryDto } from './create-grammar-category.dto';

export class UpdateGrammarCategoryDto extends PartialType(
  CreateGrammarCategoryDto,
) {}
