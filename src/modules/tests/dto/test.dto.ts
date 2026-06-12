import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { TestType } from '@prisma/client';

/**
 * Response shape của Test. Khớp với Prisma model `Test`.
 */
export class TestDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({ example: 'TOEIC Practice Test 1' })
  title: string;

  @ApiProperty({ example: 'toeic-practice-test-1' })
  slug: string;

  @ApiPropertyOptional({ nullable: true })
  description: string | null;

  @ApiPropertyOptional({ nullable: true })
  thumbnailUrl: string | null;

  @ApiProperty({
    enum: TestType,
    enumName: 'TestType',
    example: TestType.TOEIC,
  })
  type: TestType;

  @ApiProperty({ example: 120 })
  durationMinutes: number;

  @ApiProperty({ example: 200 })
  totalQuestions: number;

  @ApiProperty({ example: 990 })
  totalScore: number;

  @ApiProperty({ example: 600 })
  passingScore: number;

  @ApiProperty({ example: true })
  isFree: boolean;

  @ApiPropertyOptional({ nullable: true, example: 50 })
  unlockCost: number | null;

  @ApiProperty({ example: false })
  isPublished: boolean;

  @ApiPropertyOptional({ format: 'date-time', nullable: true })
  publishedAt: Date | null;

  @ApiPropertyOptional({ nullable: true, example: 3 })
  attemptLimit: number | null;

  @ApiProperty({ example: false })
  shuffleQuestions: boolean;

  @ApiPropertyOptional({
    format: 'uuid',
    nullable: true,
    description:
      'FK tới OverallAggregationRule — rule gộp điểm các Section thành điểm tổng.',
  })
  aggregationRuleId: string | null;

  @ApiPropertyOptional({ format: 'uuid', nullable: true })
  levelId: string | null;

  @ApiProperty({ example: true })
  status: boolean;

  @ApiProperty({ example: false })
  isDeleted: boolean;

  @ApiProperty({ format: 'date-time' })
  createdAt: Date;

  @ApiProperty({ format: 'date-time' })
  updatedAt: Date;
}
