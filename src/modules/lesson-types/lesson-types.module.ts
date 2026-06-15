import { Module } from '@nestjs/common';
import { LessonTypesController } from './lesson-types.controller';
import { LessonTypesAdminController } from './lesson-types.admin.controller';
import { LessonTypesService } from './lesson-types.service';

@Module({
  controllers: [LessonTypesController, LessonTypesAdminController],
  providers: [LessonTypesService],
  exports: [LessonTypesService],
})
export class LessonTypesModule {}
