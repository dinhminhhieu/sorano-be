import { Module } from '@nestjs/common';
import { ScoreConversionTablesAdminController } from './score-conversion-tables.admin.controller';
import { ScoreConversionTablesService } from './score-conversion-tables.service';

@Module({
  controllers: [ScoreConversionTablesAdminController],
  providers: [ScoreConversionTablesService],
  exports: [ScoreConversionTablesService],
})
export class ScoreConversionTablesModule {}
