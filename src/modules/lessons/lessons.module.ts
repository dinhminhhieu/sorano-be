import { Module } from '@nestjs/common';
import { LessonsController } from './lessons.controller';
import { LessonsAdminController } from './lessons.admin.controller';
import { LessonsService } from './lessons.service';

@Module({
  controllers: [LessonsController, LessonsAdminController],
  providers: [LessonsService],
  exports: [LessonsService],
})
export class LessonsModule {}
