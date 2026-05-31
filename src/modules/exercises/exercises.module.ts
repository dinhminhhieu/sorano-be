import { Module } from '@nestjs/common';
import { ExercisesAdminController } from './exercises.admin.controller';
import { ExercisesService } from './exercises.service';

@Module({
  controllers: [ExercisesAdminController],
  providers: [ExercisesService],
  exports: [ExercisesService],
})
export class ExercisesModule {}
