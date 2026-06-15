import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

/**
 * Response shape của Difficulty. Khớp với Prisma model `Difficulty`.
 */
export class DifficultyDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({ example: 'Trung bình' })
  name: string;

  @ApiProperty({ example: 'trung-binh' })
  slug: string;

  @ApiProperty({ example: 3, description: 'Giá trị số để sort/so sánh' })
  value: number;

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
