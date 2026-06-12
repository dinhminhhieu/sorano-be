import { IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class StartExerciseAttemptDto {
  @ApiProperty({ format: 'uuid', description: 'ID của exercise muốn làm' })
  @IsUUID()
  exerciseId: string;
}
