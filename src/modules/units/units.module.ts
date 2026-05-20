import { Module } from '@nestjs/common';
import { UnitsController } from './units.controller';
import { UnitsAdminController } from './units.admin.controller';
import { UnitsService } from './units.service';

@Module({
  controllers: [UnitsController, UnitsAdminController],
  providers: [UnitsService],
  exports: [UnitsService],
})
export class UnitsModule {}
