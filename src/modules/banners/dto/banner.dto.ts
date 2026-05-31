import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

/**
 * Response shape của Banner. Khớp với Prisma model `Banner`.
 */
export class BannerDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({ example: 'Summer Sale 2026' })
  title: string;

  @ApiProperty({ example: 'https://res.cloudinary.com/.../banner.png' })
  imageUrl: string;

  @ApiPropertyOptional({ nullable: true })
  mobileImageUrl: string | null;

  @ApiPropertyOptional({ nullable: true })
  description: string | null;

  @ApiPropertyOptional({ nullable: true, description: 'URL hoặc deeplink' })
  link: string | null;

  @ApiPropertyOptional({
    nullable: true,
    description: 'home_top / popup / sidebar...',
  })
  position: string | null;

  @ApiProperty({ example: 0 })
  order: number;

  @ApiPropertyOptional({ format: 'date-time', nullable: true })
  startAt: Date | null;

  @ApiPropertyOptional({ format: 'date-time', nullable: true })
  endAt: Date | null;

  @ApiProperty({ example: true })
  isActive: boolean;

  @ApiProperty({ example: 0 })
  clickCount: number;

  @ApiProperty({ example: 0 })
  viewCount: number;

  @ApiProperty({ example: false })
  isDeleted: boolean;

  @ApiProperty({ format: 'date-time' })
  createdAt: Date;

  @ApiProperty({ format: 'date-time' })
  updatedAt: Date;
}
