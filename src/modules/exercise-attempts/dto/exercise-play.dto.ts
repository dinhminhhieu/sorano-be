import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { QuestionType, SkillType } from '@prisma/client';
import { ExerciseAttemptDto } from './exercise-attempt.dto';

/**
 * Option đã được "khử đáp án" để render khi làm bài (ẩn isCorrect/explanation).
 */
export class AttemptOptionDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({ example: 'Paris' })
  content: string;

  @ApiPropertyOptional({ nullable: true })
  imageUrl: string | null;

  @ApiPropertyOptional({ nullable: true })
  audioUrl: string | null;

  @ApiProperty({ example: 0 })
  order: number;
}

/**
 * Câu hỏi đã "khử đáp án" (ẩn correctAnswer/explanation/metadata/isCorrect).
 */
export class AttemptQuestionDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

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
  imageUrl: string | null;

  @ApiPropertyOptional({ nullable: true })
  audioUrl: string | null;

  @ApiPropertyOptional({ nullable: true })
  videoUrl: string | null;

  @ApiPropertyOptional({ nullable: true })
  hint: string | null;

  @ApiProperty({ example: 1 })
  points: number;

  @ApiProperty({ example: 0 })
  order: number;

  @ApiPropertyOptional({ type: [AttemptOptionDto] })
  options: AttemptOptionDto[];
}

export class ExercisePlayExerciseDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({ example: 'Unit 1 - Reading practice' })
  title: string;

  @ApiPropertyOptional({ nullable: true })
  description: string | null;

  @ApiPropertyOptional({ nullable: true })
  instructions: string | null;

  @ApiProperty({
    enum: SkillType,
    enumName: 'SkillType',
    example: SkillType.MIXED,
  })
  skill: SkillType;

  @ApiPropertyOptional({ nullable: true, example: 600, description: 'Giây' })
  timeLimit: number | null;

  @ApiProperty({ example: 70 })
  passingScore: number;

  @ApiProperty({ example: false })
  shuffleQuestions: boolean;
}

/**
 * Payload khi user start bài: attempt + nội dung exercise (đã khử đáp án).
 */
export class ExercisePlayDto {
  @ApiProperty({ type: ExerciseAttemptDto })
  attempt: ExerciseAttemptDto;

  @ApiProperty({ type: ExercisePlayExerciseDto })
  exercise: ExercisePlayExerciseDto;

  @ApiProperty({ type: [AttemptQuestionDto] })
  questions: AttemptQuestionDto[];
}
