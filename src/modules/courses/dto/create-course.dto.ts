import {
  IsBoolean,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  MaxLength,
  Min,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';

export class CreateCourseDto {
  @ApiProperty({ example: 'TOEIC 700+ Mastery' })
  @IsString()
  @MaxLength(200)
  @Transform(({ value }) => value?.trim())
  title: string;

  @ApiProperty({
    example: 'toeic-700-mastery',
    description: 'kebab-case, unique toàn hệ thống',
  })
  @IsString()
  @MaxLength(220)
  @Matches(/^[a-z0-9]+(-[a-z0-9]+)*$/, {
    message: 'slug phải kebab-case',
  })
  @Transform(({ value }) => value?.trim().toLowerCase())
  slug: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(300)
  subtitle?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional()
  @IsOptional()
  thumbnailUrl?: string;

  @ApiPropertyOptional()
  @IsOptional()
  coverImageUrl?: string;

  @ApiPropertyOptional()
  @IsOptional()
  previewVideo?: string;

  @ApiPropertyOptional({ format: 'uuid', description: 'FK Skill' })
  @IsOptional()
  @IsUUID()
  skillId?: string;

  @ApiPropertyOptional({ format: 'uuid', description: 'FK Difficulty' })
  @IsOptional()
  @IsUUID()
  difficultyId?: string;

  @ApiPropertyOptional({ example: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  order?: number;

  @ApiPropertyOptional({
    description: 'CEFR level ID — gán khoá học thuộc level nào',
  })
  @IsOptional()
  @IsUUID()
  levelId?: string;

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @IsBoolean()
  isPublished?: boolean;

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @IsBoolean()
  isFeatured?: boolean;
}
