import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { AttemptStatus } from '@prisma/client';

/**
 * Response shape của TestAttempt. Khớp Prisma model `TestAttempt`.
 */
export class TestAttemptDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({ format: 'uuid' })
  userId: string;

  @ApiProperty({ format: 'uuid' })
  testId: string;

  @ApiProperty({
    enum: AttemptStatus,
    enumName: 'AttemptStatus',
    example: AttemptStatus.SUBMITTED,
  })
  status: AttemptStatus;

  @ApiPropertyOptional({
    nullable: true,
    example: 75,
    description: '% raw (điểm thô / tổng điểm thô auto-graded)',
  })
  score: number | null;

  @ApiPropertyOptional({ nullable: true, example: 100 })
  maxScore: number | null;

  @ApiProperty({ example: 60 })
  correctCount: number;

  @ApiProperty({ example: 100 })
  totalCount: number;

  @ApiProperty({ example: 3600 })
  timeSpent: number;

  @ApiProperty({ example: true })
  isPassed: boolean;

  @ApiPropertyOptional({
    nullable: true,
    example: 850,
    description:
      'Điểm quy đổi chuẩn (TOEIC 990, IELTS band...) sau aggregation',
  })
  scaledScore: number | null;

  @ApiPropertyOptional({
    nullable: true,
    example: 'B1',
    description: 'CEFR result (placement test)',
  })
  levelResult: string | null;

  @ApiProperty({ format: 'date-time' })
  startedAt: Date;

  @ApiPropertyOptional({ format: 'date-time', nullable: true })
  submittedAt: Date | null;

  @ApiPropertyOptional({ format: 'date-time', nullable: true })
  expiresAt: Date | null;
}
