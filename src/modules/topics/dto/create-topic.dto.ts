import {
  IsString,
  IsOptional,
  IsInt,
  IsUrl,
  Matches,
  MaxLength,
  Min,
  IsBoolean,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';

export class CreateTopicDto {
  @ApiProperty({ example: 'Travel', description: 'Tên chủ đề, duy nhất' })
  @IsString()
  @MaxLength(100)
  @Transform(({ value }) => value?.trim())
  name: string;

  @ApiProperty({
    example: 'travel',
    description: 'Slug kebab-case, duy nhất, dùng cho URL',
  })
  @IsString()
  @MaxLength(120)
  @Matches(/^[a-z0-9]+(-[a-z0-9]+)*$/, {
    message: 'slug phải ở dạng kebab-case (vd "business-english")',
  })
  @Transform(({ value }) => value?.trim().toLowerCase())
  slug: string;

  @ApiPropertyOptional({
    example: 'https://res.cloudinary.com/.../topics/travel.png',
  })
  @IsOptional()
  imageUrl?: string;

  @ApiPropertyOptional({ example: 'Từ vựng và mẫu câu khi đi du lịch.' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ example: 0, default: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  order?: number;

  @ApiPropertyOptional({ example: true, default: true })
  @IsOptional()
  @IsBoolean()
  @Transform(({ value }) => value === 'true' || value === true)
  status?: boolean = true;
}
