import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { RubricAggregationMethod } from '@prisma/client';

export class RubricVersionDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({ format: 'uuid' })
  rubricId: string;

  @ApiProperty({ example: 1 })
  version: number;

  @ApiProperty({
    enum: RubricAggregationMethod,
    enumName: 'RubricAggregationMethod',
  })
  aggregationMethod: RubricAggregationMethod;

  @ApiProperty()
  isPublished: boolean;

  @ApiPropertyOptional({ format: 'date-time', nullable: true })
  publishedAt: Date | null;

  @ApiPropertyOptional({ nullable: true })
  changeLog: string | null;

  @ApiProperty({ format: 'date-time' })
  createdAt: Date;
}
