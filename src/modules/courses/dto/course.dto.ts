import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { RefDto, DifficultyRefDto } from 'src/common/dto/reference.dto';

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

  @ApiPropertyOptional({ format: 'uuid', nullable: true })
  skillId: string | null;
  @ApiPropertyOptional({ type: RefDto, nullable: true })
  skill: RefDto | null;

  @ApiProperty({ example: 0 }) durationMinutes: number;
  @ApiProperty({ example: 0 }) totalUnits: number;
  @ApiProperty({ example: 0 }) totalLessons: number;

  @ApiPropertyOptional({ format: 'uuid', nullable: true })
  difficultyId: string | null;
  @ApiPropertyOptional({ type: DifficultyRefDto, nullable: true })
  difficulty: DifficultyRefDto | null;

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
