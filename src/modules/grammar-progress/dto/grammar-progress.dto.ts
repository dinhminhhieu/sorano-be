import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ProgressStatus } from '@prisma/client';

/**
 * Response shape của UserGrammarProgress. Khớp Prisma model `UserGrammarProgress`.
 */
export class GrammarProgressDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({ format: 'uuid' })
  userId: string;

  @ApiProperty({ format: 'uuid', description: 'ID của GrammarLesson' })
  lessonId: string;

  @ApiProperty({
    enum: ProgressStatus,
    enumName: 'ProgressStatus',
    example: ProgressStatus.IN_PROGRESS,
  })
  status: ProgressStatus;

  @ApiPropertyOptional({ nullable: true, example: 85 })
  score: number | null;

  @ApiPropertyOptional({ nullable: true, example: 90 })
  bestScore: number | null;

  @ApiProperty({ example: 1 })
  attempts: number;

  @ApiPropertyOptional({ format: 'date-time', nullable: true })
  completedAt: Date | null;

  @ApiProperty({ format: 'date-time' })
  createdAt: Date;

  @ApiProperty({ format: 'date-time' })
  updatedAt: Date;
}
