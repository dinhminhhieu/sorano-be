import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { QuestionType } from '@prisma/client';
import { ExerciseAttemptDto } from './exercise-attempt.dto';

/**
 * 1 đáp án đã chấm, kèm đáp án đúng được "mở khoá" sau khi nộp.
 */
export class GradedAnswerDto {
  @ApiProperty({ format: 'uuid' })
  questionId: string;

  @ApiProperty({
    enum: QuestionType,
    enumName: 'QuestionType',
    example: QuestionType.MULTIPLE_CHOICE,
  })
  type: QuestionType;

  @ApiProperty({ example: true })
  isCorrect: boolean;

  @ApiProperty({
    example: true,
    description: 'Câu có được chấm tự động không (false = chờ chấm tay)',
  })
  autoGraded: boolean;

  @ApiProperty({ example: 1 })
  pointsEarned: number;

  @ApiProperty({ type: [String], format: 'uuid' })
  selectedOptionIds: string[];

  @ApiPropertyOptional({ nullable: true })
  answerText: string | null;

  @ApiProperty({
    type: [String],
    format: 'uuid',
    description: 'Các option đúng (mở khoá sau khi nộp)',
  })
  correctOptionIds: string[];

  @ApiPropertyOptional({ nullable: true, description: 'Đáp án đúng dạng text' })
  correctAnswer: string | null;

  @ApiPropertyOptional({ nullable: true, description: 'Giải thích' })
  explanation: string | null;
}

/**
 * Kết quả 1 lượt làm bài: attempt + chi tiết từng câu đã chấm.
 */
export class ExerciseAttemptResultDto {
  @ApiProperty({ type: ExerciseAttemptDto })
  attempt: ExerciseAttemptDto;

  @ApiProperty({ type: [GradedAnswerDto] })
  answers: GradedAnswerDto[];
}
