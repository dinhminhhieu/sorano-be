import {
  IsInt,
  IsOptional,
  IsString,
  IsUrl,
  Matches,
  MaxLength,
  Min,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';

export class CreateGrammarCategoryDto {
  @ApiProperty({ example: 'Verb Tenses', description: 'Tên category, duy nhất' })
  @IsString()
  @MaxLength(120)
  @Transform(({ value }) => value?.trim())
  name: string;

  @ApiProperty({
    example: 'verb-tenses',
    description: 'Slug kebab-case, duy nhất',
  })
  @IsString()
  @MaxLength(150)
  @Matches(/^[a-z0-9]+(-[a-z0-9]+)*$/, {
    message: 'slug phải ở dạng kebab-case (vd "present-simple")',
  })
  @Transform(({ value }) => value?.trim().toLowerCase())
  slug: string;

  @ApiPropertyOptional({ example: 'Các thì trong tiếng Anh' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ example: 'https://res.cloudinary.com/.../verb-tenses.png' })
  @IsOptional()
  @IsUrl()
  iconUrl?: string;

  @ApiPropertyOptional({ example: 0, default: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  order?: number;
}
