import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ScoringMode, SkillType } from '@prisma/client';

/**
 * Response shape của TestSection. Khớp với Prisma model `TestSection`.
 */
export class TestSectionDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({ format: 'uuid' })
  testId: string;

  @ApiProperty({ example: 'Part 1 - Listening' })
  name: string;

  @ApiPropertyOptional({ nullable: true })
  description: string | null;

  @ApiProperty({
    enum: SkillType,
    enumName: 'SkillType',
    example: SkillType.LISTENING,
  })
  skill: SkillType;

  @ApiProperty({ example: 45 })
  durationMinutes: number;

  @ApiProperty({ example: 100 })
  totalQuestions: number;

  @ApiProperty({ example: 495 })
  totalScore: number;

  @ApiProperty({ example: 0 })
  order: number;

  @ApiPropertyOptional({ nullable: true })
  instructions: string | null;

  @ApiProperty({ example: false })
  shuffleQuestions: boolean;

  @ApiProperty({
    enum: ScoringMode,
    enumName: 'ScoringMode',
    example: ScoringMode.AUTO_CONVERSION,
  })
  scoringMode: ScoringMode;

  @ApiPropertyOptional({ format: 'uuid', nullable: true })
  conversionTableId: string | null;

  @ApiPropertyOptional({ format: 'uuid', nullable: true })
  rubricVersionId: string | null;
}
