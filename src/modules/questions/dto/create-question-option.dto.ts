import {
  IsBoolean,
  IsInt,
  IsOptional,
  IsString,
  IsUrl,
  MaxLength,
  Min,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';

/**
 * DTO dùng để khai báo option khi tạo/update Question. Không có endpoint
 * standalone cho QuestionOption — admin gửi cả mảng options trong payload Question.
 */
export class CreateQuestionOptionDto {
  @ApiProperty({ example: 'Paris' })
  @IsString()
  @MaxLength(500)
  @Transform(({ value }) => value?.trim())
  content: string;

  @ApiPropertyOptional({ example: 'https://res.cloudinary.com/.../opt-a.png' })
  @IsOptional()
  @IsUrl()
  imageUrl?: string;

  @ApiPropertyOptional({ example: 'https://res.cloudinary.com/.../opt-a.mp3' })
  @IsOptional()
  @IsUrl()
  audioUrl?: string;

  @ApiPropertyOptional({ example: false, default: false })
  @IsOptional()
  @IsBoolean()
  isCorrect?: boolean;

  @ApiPropertyOptional({ example: 0, default: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  order?: number;

  @ApiPropertyOptional({ example: 'Đáp án đúng vì...' })
  @IsOptional()
  @IsString()
  explanation?: string;
}
