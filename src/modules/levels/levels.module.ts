import { Module } from '@nestjs/common';
import { LevelsController } from './levels.controller';
import { LevelsAdminController } from './levels.admin.controller';
import { LevelsService } from './levels.service';

@Module({
  controllers: [LevelsController, LevelsAdminController],
  providers: [LevelsService],
  exports: [LevelsService],
})
export class LevelsModule {}
