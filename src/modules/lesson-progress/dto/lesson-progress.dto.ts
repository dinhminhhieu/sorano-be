import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ProgressStatus } from '@prisma/client';

/**
 * Response shape của LessonProgress. Khớp với Prisma model `LessonProgress`.
 */
export class LessonProgressDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({ format: 'uuid' })
  userId: string;

  @ApiProperty({ format: 'uuid' })
  lessonId: string;

  @ApiProperty({
    enum: ProgressStatus,
    enumName: 'ProgressStatus',
    example: ProgressStatus.IN_PROGRESS,
  })
  status: ProgressStatus;

  @ApiPropertyOptional({ nullable: true, example: 80 })
  score: number | null;

  @ApiPropertyOptional({ nullable: true, example: 90 })
  bestScore: number | null;

  @ApiProperty({ example: 2, description: 'Số lần hoàn thành' })
  attempts: number;

  @ApiProperty({ example: 320, description: 'Tổng số giây đã học' })
  timeSpent: number;

  @ApiProperty({
    example: 125,
    description: 'Vị trí phát video gần nhất (giây)',
  })
  lastPosition: number;

  @ApiPropertyOptional({ format: 'date-time', nullable: true })
  startedAt: Date | null;

  @ApiPropertyOptional({ format: 'date-time', nullable: true })
  completedAt: Date | null;

  @ApiProperty({ format: 'date-time' })
  createdAt: Date;

  @ApiProperty({ format: 'date-time' })
  updatedAt: Date;
}
