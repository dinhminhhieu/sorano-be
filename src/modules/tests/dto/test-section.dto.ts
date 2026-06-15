import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ScoringMode } from '@prisma/client';
import { RefDto } from 'src/common/dto/reference.dto';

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

  @ApiPropertyOptional({ format: 'uuid', nullable: true })
  skillId: string | null;
  @ApiPropertyOptional({ type: RefDto, nullable: true })
  skill: RefDto | null;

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
