import {
  ArrayMaxSize,
  IsArray,
  IsEnum,
  IsInt,
  IsObject,
  IsOptional,
  IsString,
  IsUUID,
  IsUrl,
  Max,
  Min,
  ValidateNested,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { QuestionType } from '@prisma/client';
import { CreateQuestionOptionDto } from './create-question-option.dto';

export class CreateQuestionDto {
  @ApiPropertyOptional({
    format: 'uuid',
    description: 'Gắn vào Exercise. Phải chỉ định 1 trong exerciseId/testSectionId',
  })
  @IsOptional()
  @IsUUID()
  exerciseId?: string;

  @ApiPropertyOptional({ format: 'uuid', description: 'Gắn vào TestSection' })
  @IsOptional()
  @IsUUID()
  testSectionId?: string;

  @ApiProperty({
    enum: QuestionType,
    enumName: 'QuestionType',
    example: QuestionType.MULTIPLE_CHOICE,
  })
  @IsEnum(QuestionType)
  type: QuestionType;

  @ApiProperty({ example: 'What is the capital of France?' })
  @IsString()
  @Transform(({ value }) => value?.trim())
  content: string;

  @ApiPropertyOptional({ example: 'Thủ đô của Pháp là gì?' })
  @IsOptional()
  @IsString()
  translation?: string;

  @ApiPropertyOptional({ example: 'Pháp có thủ đô là Paris từ thế kỷ X' })
  @IsOptional()
  @IsString()
  explanation?: string;

  @ApiPropertyOptional({ example: 'https://res.cloudinary.com/.../q.png' })
  @IsOptional()
  @IsUrl()
  imageUrl?: string;

  @ApiPropertyOptional({ example: 'https://res.cloudinary.com/.../q.mp3' })
  @IsOptional()
  @IsUrl()
  audioUrl?: string;

  @ApiPropertyOptional({ example: 'https://res.cloudinary.com/.../q.mp4' })
  @IsOptional()
  @IsUrl()
  videoUrl?: string;

  @ApiPropertyOptional({ example: 'Bắt đầu bằng chữ P...' })
  @IsOptional()
  @IsString()
  hint?: string;

  @ApiPropertyOptional({ example: 1, default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  points?: number;

  @ApiPropertyOptional({ example: 1, default: 1, description: '1-5' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(5)
  difficulty?: number;

  @ApiPropertyOptional({ example: 0, default: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  order?: number;

  @ApiPropertyOptional({
    description:
      'Đáp án đúng (dùng cho FILL_BLANK 1 chỗ, SHORT_ANSWER, TRUE_FALSE = "true"/"false")',
  })
  @IsOptional()
  @IsString()
  correctAnswer?: string;

  @ApiPropertyOptional({
    description:
      'Data theo type: MATCHING={pairs:[{left,right}]}, DRAG_DROP={zones:[...]}, FILL_BLANK multi={blanks:[{position,answer}]}, SHORT_ANSWER={acceptedAnswers:[...]}',
    example: { acceptedAnswers: ['Paris', 'paris'] },
  })
  @IsOptional()
  @IsObject({ each: false })
  metadata?: unknown;

  @ApiPropertyOptional({
    type: [CreateQuestionOptionDto],
    description:
      'Options cho MCQ/MS/TRUE_FALSE/IMAGE_CHOICE/ORDERING/WORD_ARRANGEMENT...',
  })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(20)
  @ValidateNested({ each: true })
  @Type(() => CreateQuestionOptionDto)
  options?: CreateQuestionOptionDto[];
}
