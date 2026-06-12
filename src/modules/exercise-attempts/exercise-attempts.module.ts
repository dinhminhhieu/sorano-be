import { Module } from '@nestjs/common';
import { ExerciseAttemptsController } from './exercise-attempts.controller';
import { ExerciseAttemptsService } from './exercise-attempts.service';

@Module({
  controllers: [ExerciseAttemptsController],
  providers: [ExerciseAttemptsService],
  exports: [ExerciseAttemptsService],
})
export class ExerciseAttemptsModule {}
