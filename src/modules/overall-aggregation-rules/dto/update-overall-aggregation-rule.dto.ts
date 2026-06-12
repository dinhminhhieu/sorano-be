import { PartialType } from '@nestjs/swagger';
import { CreateOverallAggregationRuleDto } from './create-overall-aggregation-rule.dto';

export class UpdateOverallAggregationRuleDto extends PartialType(
  CreateOverallAggregationRuleDto,
) {}
