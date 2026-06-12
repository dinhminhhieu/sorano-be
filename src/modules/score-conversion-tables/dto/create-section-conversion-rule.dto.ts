import {
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class CreateSectionConversionRuleDto {
  @ApiProperty({ example: 39, description: 'Raw score min (inclusive)' })
  @Type(() => Number)
  @IsInt()
  @Min(0)
  rawMin: number;

  @ApiProperty({ example: 40, description: 'Raw score max (inclusive)' })
  @Type(() => Number)
  @IsInt()
  @Min(0)
  rawMax: number;

  @ApiProperty({
    example: '9.0',
    description:
      'String để cover NUMBER ("450"), BAND ("9.0"), CEFR_LEVEL ("A1")',
  })
  @IsString()
  @MaxLength(20)
  resultValue: string;

  @ApiPropertyOptional({ example: 0, default: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(9999)
  order?: number;
}
