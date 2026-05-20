import {
  IsString,
  IsOptional,
  IsInt,
  IsNumber,
  MaxLength,
  Min,
  Max,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';

export class CreateLevelDto {
  @ApiProperty({ example: 'A1', description: 'CEFR code, duy nhất' })
  @IsString()
  @MaxLength(10)
  @Transform(({ value }) => value?.trim())
  cefrLevel: string;

  @ApiProperty({ example: 'Beginner' })
  @IsString()
  @MaxLength(100)
  @Transform(({ value }) => value?.trim())
  name: string;

  @ApiPropertyOptional({ example: 'Trình độ cơ bản, từ vựng ~500 từ.' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ example: 10, minimum: 0, maximum: 990 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(990)
  toeicScoreMin?: number;

  @ApiPropertyOptional({ example: 250, minimum: 0, maximum: 990 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(990)
  toeicScoreMax?: number;

  @ApiPropertyOptional({ example: 0, minimum: 0, maximum: 9 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  @Max(9)
  ieltsMin?: number;

  @ApiPropertyOptional({ example: 3.5, minimum: 0, maximum: 9 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  @Max(9)
  ieltsMax?: number;

  @ApiProperty({ example: 1, description: 'Thứ tự hiển thị, duy nhất' })
  @Type(() => Number)
  @IsInt()
  @Min(0)
  order: number;
}
