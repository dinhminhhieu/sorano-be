import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

/**
 * Response shape của GrammarCategory. Khớp với Prisma model `GrammarCategory`.
 */
export class GrammarCategoryDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({ example: 'Verb Tenses' })
  name: string;

  @ApiProperty({ example: 'verb-tenses' })
  slug: string;

  @ApiPropertyOptional({ nullable: true })
  description: string | null;

  @ApiPropertyOptional({ nullable: true })
  iconUrl: string | null;

  @ApiProperty({ example: 0 })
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
