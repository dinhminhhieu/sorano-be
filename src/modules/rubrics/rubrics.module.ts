import { Module } from '@nestjs/common';
import { RubricsAdminController } from './rubrics.admin.controller';
import { RubricVersionsAdminController } from './rubric-versions.admin.controller';
import { RubricCriteriaAdminController } from './rubric-criteria.admin.controller';
import { RubricsService } from './rubrics.service';

@Module({
  controllers: [
    RubricsAdminController,
    RubricVersionsAdminController,
    RubricCriteriaAdminController,
  ],
  providers: [RubricsService],
  exports: [RubricsService],
})
export class RubricsModule {}
