import { PartialType } from '@nestjs/swagger';
import { CreateRubricVersionDto } from './create-rubric-version.dto';

export class UpdateRubricVersionDto extends PartialType(
  CreateRubricVersionDto,
) {}
