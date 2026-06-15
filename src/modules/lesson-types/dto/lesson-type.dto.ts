import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

/**
 * Response shape của LessonType. Khớp với Prisma model `LessonType`.
 */
export class LessonTypeDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({ example: 'Video' })
  name: string;

  @ApiProperty({ example: 'video' })
  slug: string;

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
