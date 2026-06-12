import { PartialType } from '@nestjs/swagger';
import { CreateSectionConversionRuleDto } from './create-section-conversion-rule.dto';

export class UpdateSectionConversionRuleDto extends PartialType(
  CreateSectionConversionRuleDto,
) {}
