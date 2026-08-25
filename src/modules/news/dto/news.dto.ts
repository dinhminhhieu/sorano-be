import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

/**
 * Response shape của News. Khớp với Prisma model `News`.
 */
export class NewsDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({ example: '5 mẹo ghi nhớ từ vựng lâu hơn gấp 3 lần' })
  title: string;

  @ApiProperty({
    example: 'Học từ vựng mãi không nhớ? Áp dụng 5 nguyên tắc khoa học sau.',
  })
  summary: string;

  @ApiProperty({ example: '<p>Nội dung bài viết dạng HTML...</p>' })
  content: string;

  @ApiProperty({ example: 'https://res.cloudinary.com/.../news.png' })
  imageUrl: string;

  @ApiProperty({ example: 'Từ vựng' })
  category: string;

  @ApiProperty({ example: 'Sorano Team' })
  author: string;

  @ApiProperty({ example: true })
  isActive: boolean;

  @ApiProperty({ format: 'date-time' })
  publishedAt: Date;

  @ApiProperty({ example: 0 })
  viewCount: number;

  @ApiProperty({ example: false })
  isDeleted: boolean;

  @ApiPropertyOptional({ nullable: true })
  createdBy: string | null;

  @ApiProperty({ format: 'date-time' })
  createdAt: Date;

  @ApiProperty({ format: 'date-time' })
  updatedAt: Date;
}
