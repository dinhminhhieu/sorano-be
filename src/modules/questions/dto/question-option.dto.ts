import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

/**
 * Response shape của QuestionOption. Khớp với Prisma model `QuestionOption`.
 */
export class QuestionOptionDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({ format: 'uuid' })
  questionId: string;

  @ApiProperty({ example: 'Option A' })
  content: string;

  @ApiPropertyOptional({ nullable: true })
  imageUrl: string | null;

  @ApiPropertyOptional({ nullable: true })
  audioUrl: string | null;

  @ApiProperty({ example: false })
  isCorrect: boolean;

  @ApiProperty({ example: 0 })
  order: number;

  @ApiPropertyOptional({ nullable: true })
  explanation: string | null;
}
