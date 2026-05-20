import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

/**
 * Response shape của GrammarLesson. Khớp với Prisma model `GrammarLesson`.
 */
export class GrammarLessonDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({ format: 'uuid' })
  categoryId: string;

  @ApiProperty({ example: 'Present Simple' })
  title: string;

  @ApiProperty({ example: 'present-simple' })
  slug: string;

  @ApiPropertyOptional({ nullable: true })
  summary: string | null;

  @ApiProperty({ example: 'Markdown content...' })
  content: string;

  @ApiPropertyOptional({ nullable: true, example: 'S + V(s/es) + O' })
  formula: string | null;

  @ApiPropertyOptional({
    nullable: true,
    description: 'Array of example objects [{ en, vi, audio }]',
  })
  examples: unknown;

  @ApiPropertyOptional({ nullable: true })
  imageUrl: string | null;

  @ApiPropertyOptional({ nullable: true })
  videoUrl: string | null;

  @ApiProperty({ example: 0 })
  order: number;

  @ApiProperty({ example: 20 })
  xpReward: number;

  @ApiPropertyOptional({ format: 'uuid', nullable: true })
  levelId: string | null;

  @ApiPropertyOptional({ format: 'uuid', nullable: true })
  topicId: string | null;

  @ApiProperty({ example: true })
  status: boolean;

  @ApiProperty({ example: false })
  isDeleted: boolean;

  @ApiProperty({ format: 'date-time' })
  createdAt: Date;

  @ApiProperty({ format: 'date-time' })
  updatedAt: Date;
}
