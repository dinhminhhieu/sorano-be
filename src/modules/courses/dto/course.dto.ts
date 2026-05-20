import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { SkillType } from '@prisma/client';

export class CourseDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty() title: string;
  @ApiProperty() slug: string;

  @ApiPropertyOptional({ nullable: true }) subtitle: string | null;
  @ApiPropertyOptional({ nullable: true }) description: string | null;
  @ApiPropertyOptional({ nullable: true }) thumbnailUrl: string | null;
  @ApiPropertyOptional({ nullable: true }) coverImageUrl: string | null;
  @ApiPropertyOptional({ nullable: true }) previewVideo: string | null;

  @ApiProperty({ enum: SkillType, enumName: 'SkillType' })
  skill: SkillType;

  @ApiProperty({ example: 0 }) durationMinutes: number;
  @ApiProperty({ example: 0 }) totalUnits: number;
  @ApiProperty({ example: 0 }) totalLessons: number;
  @ApiProperty({ example: 1, minimum: 1, maximum: 5 }) difficulty: number;
  @ApiProperty({ example: 0 }) order: number;
  @ApiProperty({ example: 0 }) rating: number;
  @ApiProperty({ example: 0 }) reviewCount: number;
  @ApiProperty({ example: 0 }) enrollmentCount: number;

  @ApiProperty({ example: false }) isPublished: boolean;
  @ApiPropertyOptional({ nullable: true, format: 'date-time' })
  publishedAt: Date | null;
  @ApiProperty({ example: false }) isFeatured: boolean;

  @ApiPropertyOptional({ nullable: true, format: 'uuid' })
  levelId: string | null;

  @ApiProperty({ example: true }) status: boolean;
  @ApiProperty({ example: false }) isDeleted: boolean;
  @ApiProperty({ format: 'date-time' }) createdAt: Date;
  @ApiProperty({ format: 'date-time' }) updatedAt: Date;
}
