import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { AttemptStatus } from '@prisma/client';

/**
 * Response shape của ExerciseAttempt. Khớp Prisma model `ExerciseAttempt`.
 */
export class ExerciseAttemptDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({ format: 'uuid' })
  userId: string;

  @ApiProperty({ format: 'uuid' })
  exerciseId: string;

  @ApiProperty({
    enum: AttemptStatus,
    enumName: 'AttemptStatus',
    example: AttemptStatus.GRADED,
  })
  status: AttemptStatus;

  @ApiPropertyOptional({
    nullable: true,
    example: 80,
    description: '% (0-100)',
  })
  score: number | null;

  @ApiPropertyOptional({
    nullable: true,
    example: 10,
    description: 'Tổng điểm tối đa của các câu được chấm tự động',
  })
  maxScore: number | null;

  @ApiProperty({ example: 8, description: 'Số câu đúng (auto-graded)' })
  correctCount: number;

  @ApiProperty({ example: 10, description: 'Tổng số câu trong exercise' })
  totalCount: number;

  @ApiProperty({ example: 300, description: 'Giây làm bài' })
  timeSpent: number;

  @ApiProperty({ example: true })
  isPassed: boolean;

  @ApiProperty({ format: 'date-time' })
  startedAt: Date;

  @ApiPropertyOptional({ format: 'date-time', nullable: true })
  submittedAt: Date | null;
}
