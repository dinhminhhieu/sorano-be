import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

/**
 * Response shape của Topic. Khớp với Prisma model `Topic`.
 */
export class TopicDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({ example: 'Travel' })
  name: string;

  @ApiProperty({ example: 'travel' })
  slug: string;

  @ApiProperty({ example: '' })
  imageUrl: string;

  @ApiPropertyOptional({ nullable: true })
  description: string | null;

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
