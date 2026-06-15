import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { QuestionType } from '@prisma/client';
import { DifficultyRefDto } from 'src/common/dto/reference.dto';
import { QuestionOptionDto } from './question-option.dto';

/**
 * Response shape của Question. Khớp với Prisma model `Question`.
 */
export class QuestionDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiPropertyOptional({ format: 'uuid', nullable: true })
  exerciseId: string | null;

  @ApiPropertyOptional({ format: 'uuid', nullable: true })
  testSectionId: string | null;

  @ApiProperty({
    enum: QuestionType,
    enumName: 'QuestionType',
    example: QuestionType.MULTIPLE_CHOICE,
  })
  type: QuestionType;

  @ApiProperty({ example: 'What is the capital of France?' })
  content: string;

  @ApiPropertyOptional({ nullable: true })
  translation: string | null;

  @ApiPropertyOptional({ nullable: true })
  explanation: string | null;

  @ApiPropertyOptional({ nullable: true })
  imageUrl: string | null;

  @ApiPropertyOptional({ nullable: true })
  audioUrl: string | null;

  @ApiPropertyOptional({ nullable: true })
  videoUrl: string | null;

  @ApiPropertyOptional({ nullable: true })
  hint: string | null;

  @ApiProperty({ example: 1 })
  points: number;

  @ApiPropertyOptional({ format: 'uuid', nullable: true })
  difficultyId: string | null;
  @ApiPropertyOptional({ type: DifficultyRefDto, nullable: true })
  difficulty: DifficultyRefDto | null;

  @ApiProperty({ example: 0 })
  order: number;

  @ApiPropertyOptional({
    nullable: true,
    description: 'Dùng cho FILL_BLANK, SHORT_ANSWER, TRUE_FALSE',
  })
  correctAnswer: string | null;

  @ApiPropertyOptional({
    nullable: true,
    description:
      'Dữ liệu thêm tùy type: MATCHING.pairs, DRAG_DROP.zones, multi-blank FILL_BLANK.blanks, SHORT_ANSWER.acceptedAnswers...',
  })
  metadata: unknown;

  @ApiProperty({ example: true })
  status: boolean;

  @ApiProperty({ example: false })
  isDeleted: boolean;

  @ApiProperty({ format: 'date-time' })
  createdAt: Date;

  @ApiProperty({ format: 'date-time' })
  updatedAt: Date;

  @ApiPropertyOptional({ type: [QuestionOptionDto] })
  options?: QuestionOptionDto[];
}
