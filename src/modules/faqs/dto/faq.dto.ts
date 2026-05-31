import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

/**
 * Response shape của FAQ. Khớp với Prisma model `FAQ`.
 */
export class FaqDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({ example: 'Làm sao để đổi mật khẩu?' })
  question: string;

  @ApiProperty({ example: 'Vào Settings → Security → Change password...' })
  answer: string;

  @ApiPropertyOptional({ nullable: true, example: 'account' })
  category: string | null;

  @ApiProperty({ example: 0 })
  order: number;

  @ApiProperty({ example: 0 })
  viewCount: number;

  @ApiProperty({ example: true })
  isActive: boolean;

  @ApiProperty({ example: false })
  isDeleted: boolean;

  @ApiProperty({ format: 'date-time' })
  createdAt: Date;

  @ApiProperty({ format: 'date-time' })
  updatedAt: Date;
}
