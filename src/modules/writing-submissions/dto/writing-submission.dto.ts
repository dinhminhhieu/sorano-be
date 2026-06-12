import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

/**
 * Response shape của WritingSubmission. Khớp Prisma model `WritingSubmission`.
 */
export class WritingSubmissionDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({ format: 'uuid' })
  userId: string;

  @ApiPropertyOptional({ format: 'uuid', nullable: true })
  promptId: string | null;

  @ApiPropertyOptional({ format: 'uuid', nullable: true })
  questionId: string | null;

  @ApiPropertyOptional({ format: 'uuid', nullable: true })
  testAttemptId: string | null;

  @ApiProperty({ example: 'My essay about climate change...' })
  content: string;

  @ApiProperty({ example: 250 })
  wordCount: number;

  @ApiProperty({ example: 1200, description: 'Giây làm bài' })
  timeSpent: number;

  @ApiProperty({ example: false })
  isDraft: boolean;

  @ApiProperty({ format: 'date-time' })
  submittedAt: Date;

  @ApiProperty({ format: 'date-time' })
  updatedAt: Date;
}
