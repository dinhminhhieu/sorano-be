import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

/**
 * Response shape của Level. Khớp với Prisma model `Level`.
 */
export class LevelDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({ example: 'A1' })
  cefrLevel: string;

  @ApiProperty({ example: 'Beginner' })
  name: string;

  @ApiPropertyOptional({ nullable: true })
  description: string | null;

  @ApiPropertyOptional({ nullable: true, example: 10 })
  toeicScoreMin: number | null;

  @ApiPropertyOptional({ nullable: true, example: 250 })
  toeicScoreMax: number | null;

  @ApiPropertyOptional({ nullable: true, example: 0 })
  ieltsMin: number | null;

  @ApiPropertyOptional({ nullable: true, example: 3.5 })
  ieltsMax: number | null;

  @ApiProperty({ example: 1 })
  order: number;

  @ApiProperty({ example: true })
  status: boolean;

  @ApiProperty({ example: false })
  isDeleted: boolean;

  @ApiProperty({ format: 'date-time' })
  createdAt: Date;

  @ApiProperty({ format: 'date-time' })
  updatedAt: Date;
}
