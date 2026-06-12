import {
  IsEnum,
  IsObject,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { OverallAggregationMethod } from '@prisma/client';

export class CreateOverallAggregationRuleDto {
  @ApiProperty({ example: 'IELTS Overall Band' })
  @IsString()
  @MaxLength(255)
  @Transform(({ value }) => value?.trim())
  name: string;

  @ApiPropertyOptional({ example: 'Average 4 sections, round nearest 0.5' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({
    enum: OverallAggregationMethod,
    enumName: 'OverallAggregationMethod',
    example: OverallAggregationMethod.AVG_ROUND_IELTS,
  })
  @IsEnum(OverallAggregationMethod)
  method: OverallAggregationMethod;

  @ApiPropertyOptional({
    description:
      'Tham số tuỳ method. CUSTOM → formula. CEFR_FROM_RAW → thresholds [{minRaw, levelCefr}].',
    example: {
      thresholds: [
        { minRaw: 0, levelCefr: 'A1' },
        { minRaw: 20, levelCefr: 'A2' },
      ],
    },
  })
  @IsOptional()
  @IsObject({ each: false })
  config?: unknown;
}
