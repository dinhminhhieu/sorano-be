import { PartialType } from '@nestjs/swagger';
import { CreateReadingPassageDto } from './create-reading-passage.dto';

export class UpdateReadingPassageDto extends PartialType(
  CreateReadingPassageDto,
) {}
