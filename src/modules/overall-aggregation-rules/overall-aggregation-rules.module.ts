import { Module } from '@nestjs/common';
import { OverallAggregationRulesAdminController } from './overall-aggregation-rules.admin.controller';
import { OverallAggregationRulesService } from './overall-aggregation-rules.service';

@Module({
  controllers: [OverallAggregationRulesAdminController],
  providers: [OverallAggregationRulesService],
  exports: [OverallAggregationRulesService],
})
export class OverallAggregationRulesModule {}
