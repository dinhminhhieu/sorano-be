import { PartialType } from '@nestjs/swagger';
import { CreateSectionConversionTableDto } from './create-section-conversion-table.dto';

export class UpdateSectionConversionTableDto extends PartialType(
  CreateSectionConversionTableDto,
) {}
