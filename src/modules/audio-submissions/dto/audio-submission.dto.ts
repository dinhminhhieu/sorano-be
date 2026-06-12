import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class AudioSubmissionDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({ format: 'uuid' })
  userId: string;

  @ApiPropertyOptional({ format: 'uuid', nullable: true })
  speakingPromptId: string | null;

  @ApiPropertyOptional({ format: 'uuid', nullable: true })
  questionId: string | null;

  @ApiPropertyOptional({ format: 'uuid', nullable: true })
  testAttemptId: string | null;

  @ApiProperty()
  audioUrl: string;

  @ApiPropertyOptional({ nullable: true })
  transcript: string | null;

  @ApiProperty({ example: 45 })
  duration: number;

  @ApiProperty({ format: 'date-time' })
  createdAt: Date;
}
