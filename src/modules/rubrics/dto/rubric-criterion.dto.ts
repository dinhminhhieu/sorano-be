import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class RubricCriterionDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({ format: 'uuid' })
  versionId: string;

  @ApiProperty({ example: 'TASK_ACHIEVEMENT' })
  code: string;

  @ApiProperty()
  name: string;

  @ApiPropertyOptional({ nullable: true })
  description: string | null;

  @ApiProperty({ example: 0 })
  minScore: number;

  @ApiProperty({ example: 9 })
  maxScore: number;

  @ApiProperty({ example: 0.5 })
  step: number;

  @ApiProperty({ example: 1.0 })
  weight: number;

  @ApiProperty({ example: 0 })
  order: number;
}
