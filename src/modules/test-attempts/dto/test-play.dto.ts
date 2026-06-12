import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { QuestionType, ScoringMode, SkillType, TestType } from '@prisma/client';
import { TestAttemptDto } from './test-attempt.dto';

export class TestPlayOptionDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty()
  content: string;

  @ApiPropertyOptional({ nullable: true })
  imageUrl: string | null;

  @ApiPropertyOptional({ nullable: true })
  audioUrl: string | null;

  @ApiProperty({ example: 0 })
  order: number;
}

/** Câu hỏi đã khử đáp án để render khi làm bài. */
export class TestPlayQuestionDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({
    enum: QuestionType,
    enumName: 'QuestionType',
    example: QuestionType.MULTIPLE_CHOICE,
  })
  type: QuestionType;

  @ApiProperty()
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

  @ApiPropertyOptional({ type: [TestPlayOptionDto] })
  options: TestPlayOptionDto[];
}

export class TestPlaySectionDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({ example: 'Listening' })
  name: string;

  @ApiPropertyOptional({ nullable: true })
  description: string | null;

  @ApiProperty({
    enum: SkillType,
    enumName: 'SkillType',
    example: SkillType.LISTENING,
  })
  skill: SkillType;

  @ApiProperty({ example: 30 })
  durationMinutes: number;

  @ApiProperty({ example: 0 })
  order: number;

  @ApiPropertyOptional({ nullable: true })
  instructions: string | null;

  @ApiProperty({ example: false })
  shuffleQuestions: boolean;

  @ApiProperty({
    enum: ScoringMode,
    enumName: 'ScoringMode',
    example: ScoringMode.AUTO_CONVERSION,
  })
  scoringMode: ScoringMode;

  @ApiProperty({ type: [TestPlayQuestionDto] })
  questions: TestPlayQuestionDto[];
}

export class TestPlayTestDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({ example: 'TOEIC Practice Test 1' })
  title: string;

  @ApiPropertyOptional({ nullable: true })
  description: string | null;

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

  @ApiProperty({ example: 60 })
  passingScore: number;

  @ApiProperty({ example: false })
  shuffleQuestions: boolean;
}

/** Payload khi user start test: attempt + test + sections (đã khử đáp án). */
export class TestPlayDto {
  @ApiProperty({ type: TestAttemptDto })
  attempt: TestAttemptDto;

  @ApiProperty({ type: TestPlayTestDto })
  test: TestPlayTestDto;

  @ApiProperty({ type: [TestPlaySectionDto] })
  sections: TestPlaySectionDto[];
}
