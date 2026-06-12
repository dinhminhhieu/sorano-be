import { IsBoolean, IsEnum, IsOptional, IsString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { RubricAggregationMethod } from '@prisma/client';

export class CreateRubricVersionDto {
  @ApiProperty({
    enum: RubricAggregationMethod,
    enumName: 'RubricAggregationMethod',
    example: RubricAggregationMethod.AVG,
  })
  @IsEnum(RubricAggregationMethod)
  aggregationMethod: RubricAggregationMethod;

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @IsBoolean()
  isPublished?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  changeLog?: string;
}
