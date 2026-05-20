import {
  IsInt,
  IsObject,
  IsOptional,
  IsString,
  IsUUID,
  IsUrl,
  Matches,
  MaxLength,
  Min,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';

export class CreateGrammarLessonDto {
  @ApiProperty({ format: 'uuid', description: 'ID của GrammarCategory' })
  @IsUUID()
  categoryId: string;

  @ApiProperty({ example: 'Present Simple' })
  @IsString()
  @MaxLength(200)
  @Transform(({ value }) => value?.trim())
  title: string;

  @ApiProperty({
    example: 'present-simple',
    description: 'Slug kebab-case toàn hệ thống, duy nhất',
  })
  @IsString()
  @MaxLength(200)
  @Matches(/^[a-z0-9]+(-[a-z0-9]+)*$/, {
    message: 'slug phải ở dạng kebab-case',
  })
  @Transform(({ value }) => value?.trim().toLowerCase())
  slug: string;

  @ApiPropertyOptional({ example: 'Tóm tắt ngắn về thì hiện tại đơn' })
  @IsOptional()
  @IsString()
  summary?: string;

  @ApiProperty({ example: '## Định nghĩa\nMarkdown content...' })
  @IsString()
  content: string;

  @ApiPropertyOptional({ example: 'S + V(s/es) + O' })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  formula?: string;

  @ApiPropertyOptional({
    description: 'Mảng ví dụ [{ en, vi, audio }]',
    example: [{ en: 'I go to school.', vi: 'Tôi đi học.', audio: null }],
  })
  @IsOptional()
  @IsObject({ each: false })
  examples?: unknown;

  @ApiPropertyOptional({ example: 'https://res.cloudinary.com/.../grammar.png' })
  @IsOptional()
  @IsUrl()
  imageUrl?: string;

  @ApiPropertyOptional({ example: 'https://res.cloudinary.com/.../grammar.mp4' })
  @IsOptional()
  @IsUrl()
  videoUrl?: string;

  @ApiPropertyOptional({ example: 0, default: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  order?: number;

  @ApiPropertyOptional({ example: 20, default: 20 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  xpReward?: number;

  @ApiPropertyOptional({ format: 'uuid' })
  @IsOptional()
  @IsUUID()
  levelId?: string;

  @ApiPropertyOptional({ format: 'uuid' })
  @IsOptional()
  @IsUUID()
  topicId?: string;
}
