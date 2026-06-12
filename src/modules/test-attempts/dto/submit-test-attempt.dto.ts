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

export class SubmitTestAnswerDto {
  @ApiProperty({ format: 'uuid', description: 'ID câu hỏi' })
  @IsUUID()
  questionId: string;

  @ApiPropertyOptional({
    type: [String],
    format: 'uuid',
    description: 'Option đã chọn (câu trắc nghiệm)',
  })
  @IsOptional()
  @IsArray()
  @IsUUID('all', { each: true })
  selectedOptionIds?: string[];

  @ApiPropertyOptional({
    description: 'Đáp án text (FILL_BLANK/SHORT_ANSWER) HOẶC nội dung ESSAY',
  })
  @IsOptional()
  @IsString()
  answerText?: string;

  @ApiPropertyOptional({
    description: 'URL audio (câu SPEAKING_* / PRONUNCIATION)',
  })
  @IsOptional()
  @IsString()
  audioUrl?: string;

  @ApiPropertyOptional({ description: 'STT transcript cho câu speaking' })
  @IsOptional()
  @IsString()
  transcript?: string;

  @ApiPropertyOptional({ example: 45, description: 'Thời lượng audio (giây)' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  duration?: number;

  @ApiPropertyOptional({ description: 'Dữ liệu cấu trúc (MATCHING/DRAG_DROP)' })
  @IsOptional()
  @IsObject()
  metadata?: Record<string, unknown>;

  @ApiPropertyOptional({ example: 30, description: 'Giây dành cho câu này' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  timeSpent?: number;
}

export class SubmitTestAttemptDto {
  @ApiPropertyOptional({ example: 3600, description: 'Tổng giây làm bài' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  timeSpent?: number;

  @ApiProperty({
    type: [SubmitTestAnswerDto],
    description: 'Đáp án mọi section',
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SubmitTestAnswerDto)
  answers: SubmitTestAnswerDto[];
}
