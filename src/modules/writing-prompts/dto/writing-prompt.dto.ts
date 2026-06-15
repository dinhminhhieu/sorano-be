import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { DifficultyRefDto } from 'src/common/dto/reference.dto';

/**
 * Response shape của WritingPrompt. Khớp với Prisma model `WritingPrompt`.
 */
export class WritingPromptDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({ example: 'Describe your hometown' })
  title: string;

  @ApiProperty({ example: 'Write an essay about your hometown...' })
  promptText: string;

  @ApiPropertyOptional({ nullable: true })
  translation: string | null;

  @ApiPropertyOptional({ nullable: true })
  sampleAnswer: string | null;

  @ApiPropertyOptional({ nullable: true, example: 'essay' })
  type: string | null;

  @ApiProperty({ example: 50 })
  minWords: number;

  @ApiProperty({ example: 500 })
  maxWords: number;

  @ApiPropertyOptional({ nullable: true, example: 30, description: 'Phút' })
  timeLimit: number | null;

  @ApiPropertyOptional({ format: 'uuid', nullable: true })
  difficultyId: string | null;
  @ApiPropertyOptional({ type: DifficultyRefDto, nullable: true })
  difficulty: DifficultyRefDto | null;

  @ApiProperty({ example: true })
  status: boolean;

  @ApiProperty({ example: false })
  isDeleted: boolean;

  @ApiProperty({ format: 'date-time' })
  createdAt: Date;

  @ApiProperty({ format: 'date-time' })
  updatedAt: Date;
}
