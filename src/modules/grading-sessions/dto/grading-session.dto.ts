import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { GraderType } from '@prisma/client';

export class GradingSessionDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiPropertyOptional({ format: 'uuid', nullable: true })
  writingSubmissionId: string | null;

  @ApiPropertyOptional({ format: 'uuid', nullable: true })
  audioSubmissionId: string | null;

  @ApiProperty({ format: 'uuid' })
  rubricVersionId: string;

  @ApiPropertyOptional({ nullable: true, example: 7.5 })
  overallScore: number | null;

  @ApiProperty({ enum: GraderType, enumName: 'GraderType' })
  graderType: GraderType;

  @ApiPropertyOptional({ format: 'uuid', nullable: true })
  reviewerId: string | null;

  @ApiPropertyOptional({ nullable: true })
  aiModel: string | null;

  @ApiPropertyOptional({ nullable: true })
  comment: string | null;

  @ApiPropertyOptional({ nullable: true })
  corrections: unknown;

  @ApiPropertyOptional({ nullable: true })
  suggestions: string | null;

  @ApiPropertyOptional({ format: 'uuid', nullable: true })
  testAttemptId: string | null;

  @ApiProperty()
  isPrimary: boolean;

  @ApiProperty({ format: 'date-time' })
  createdAt: Date;

  @ApiProperty({ format: 'date-time' })
  updatedAt: Date;
}
