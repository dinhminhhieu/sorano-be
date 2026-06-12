import {
  IsArray,
  IsInt,
  IsObject,
  IsOptional,
  IsString,
  IsUUID,
  Min,
  ValidateNested,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class SubmitAnswerDto {
  @ApiProperty({ format: 'uuid', description: 'ID câu hỏi' })
  @IsUUID()
  questionId: string;

  @ApiPropertyOptional({
    type: [String],
    format: 'uuid',
    description: 'Các option đã chọn (MCQ/MULTIPLE_SELECT/TRUE_FALSE...)',
  })
  @IsOptional()
  @IsArray()
  @IsUUID('all', { each: true })
  selectedOptionIds?: string[];

  @ApiPropertyOptional({
    description: 'Đáp án text (FILL_BLANK/SHORT_ANSWER/WORD_ARRANGEMENT...)',
  })
  @IsOptional()
  @IsString()
  answerText?: string;

  @ApiPropertyOptional({
    description: 'Dữ liệu cấu trúc cho MATCHING/DRAG_DROP (zone mapping...)',
  })
  @IsOptional()
  @IsObject()
  metadata?: Record<string, unknown>;

  @ApiPropertyOptional({ example: 15, description: 'Giây dành cho câu này' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  timeSpent?: number;
}

export class SubmitExerciseAttemptDto {
  @ApiPropertyOptional({ example: 300, description: 'Tổng giây làm bài' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  timeSpent?: number;

  @ApiProperty({ type: [SubmitAnswerDto], description: 'Danh sách đáp án' })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SubmitAnswerDto)
  answers: SubmitAnswerDto[];
}
