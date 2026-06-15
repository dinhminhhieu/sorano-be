import {
  IsBoolean,
  IsInt,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  Min,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';

export class CreateDifficultyDto {
  @ApiProperty({ example: 'Trung bình', description: 'Tên độ khó, duy nhất' })
  @IsString()
  @MaxLength(100)
  @Transform(({ value }) => value?.trim())
  name: string;

  @ApiProperty({
    example: 'trung-binh',
    description: 'Slug kebab-case, duy nhất',
  })
  @IsString()
  @MaxLength(120)
  @Matches(/^[a-z0-9]+(-[a-z0-9]+)*$/, {
    message: 'slug phải ở dạng kebab-case (vd "trung-binh")',
  })
  @Transform(({ value }) => value?.trim().toLowerCase())
  slug: string;

  @ApiProperty({
    example: 3,
    description: 'Giá trị số để sắp xếp/so sánh độ khó (duy nhất)',
  })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  value: number;

  @ApiPropertyOptional()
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
