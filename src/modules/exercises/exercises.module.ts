import { Module } from '@nestjs/common';
import { ExercisesController } from './exercises.controller';
import { ExercisesAdminController } from './exercises.admin.controller';
import { ExercisesService } from './exercises.service';

@Module({
  controllers: [ExercisesController, ExercisesAdminController],
  providers: [ExercisesService],
  exports: [ExercisesService],
})
export class ExercisesModule {}
