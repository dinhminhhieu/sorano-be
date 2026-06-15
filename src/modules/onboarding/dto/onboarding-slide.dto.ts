import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

/**
 * Response shape của OnboardingSlide. Khớp với Prisma model `OnboardingSlide`.
 */
export class OnboardingSlideDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({ example: 'Học tiếng Anh mỗi ngày' })
  title: string;

  @ApiPropertyOptional({ nullable: true })
  description: string | null;

  @ApiProperty({ example: 'https://res.cloudinary.com/.../onboarding-1.png' })
  imageUrl: string;

  @ApiProperty({ example: 0 })
  order: number;

  @ApiProperty({ example: true })
  isActive: boolean;

  @ApiProperty({ example: false })
  isDeleted: boolean;

  @ApiProperty({ format: 'date-time' })
  createdAt: Date;

  @ApiProperty({ format: 'date-time' })
  updatedAt: Date;
}
