import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

/**
 * Response shape của ReadingPassage. Khớp với Prisma model `ReadingPassage`.
 */
export class ReadingPassageDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({ example: 'A trip to London' })
  title: string;

  @ApiProperty({ example: 'Full passage content...' })
  content: string;

  @ApiPropertyOptional({ nullable: true })
  translation: string | null;

  @ApiPropertyOptional({ nullable: true })
  audioUrl: string | null;

  @ApiPropertyOptional({ nullable: true })
  imageUrl: string | null;

  @ApiPropertyOptional({ nullable: true })
  source: string | null;

  @ApiProperty({ example: 0 })
  wordCount: number;

  @ApiProperty({ example: 0, description: 'Phút ước tính đọc' })
  readingTime: number;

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
