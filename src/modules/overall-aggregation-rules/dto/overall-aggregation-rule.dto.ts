import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { OverallAggregationMethod } from '@prisma/client';

export class OverallAggregationRuleDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({ example: 'IELTS Overall Band' })
  name: string;

  @ApiPropertyOptional({ nullable: true })
  description: string | null;

  @ApiProperty({
    enum: OverallAggregationMethod,
    enumName: 'OverallAggregationMethod',
  })
  method: OverallAggregationMethod;

  @ApiPropertyOptional({ nullable: true })
  config: unknown;

  @ApiProperty({ example: true })
  status: boolean;

  @ApiProperty({ example: false })
  isDeleted: boolean;

  @ApiProperty({ format: 'date-time' })
  createdAt: Date;

  @ApiProperty({ format: 'date-time' })
  updatedAt: Date;
}
