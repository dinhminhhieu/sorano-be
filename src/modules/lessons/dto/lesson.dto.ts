import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { RefDto } from 'src/common/dto/reference.dto';

export class LessonDto {
  @ApiProperty({ format: 'uuid' }) id: string;
  @ApiProperty({ format: 'uuid' }) unitId: string;
  @ApiProperty() title: string;
  @ApiProperty() slug: string;
  @ApiPropertyOptional({ nullable: true }) description: string | null;

  @ApiPropertyOptional({ format: 'uuid', nullable: true })
  typeId: string | null;
  @ApiPropertyOptional({ type: RefDto, nullable: true })
  type: RefDto | null;

  @ApiPropertyOptional({ format: 'uuid', nullable: true })
  skillId: string | null;
  @ApiPropertyOptional({ type: RefDto, nullable: true })
  skill: RefDto | null;

  @ApiPropertyOptional({ nullable: true }) thumbnailUrl: string | null;
  @ApiPropertyOptional({ nullable: true }) videoUrl: string | null;
  @ApiPropertyOptional({ nullable: true }) audioUrl: string | null;
  @ApiPropertyOptional({ nullable: true }) subtitleUrl: string | null;
  @ApiPropertyOptional({ nullable: true }) content: string | null;

  @ApiProperty({ example: 0 }) duration: number;
  @ApiProperty({ example: 10 }) xpReward: number;
  @ApiProperty({ example: 0 }) coinReward: number;
  @ApiProperty({ example: 0 }) order: number;
  @ApiProperty({ example: false }) isPreview: boolean;
  @ApiProperty({ example: false }) isLocked: boolean;
  @ApiProperty({ example: 70 }) passingScore: number;

  @ApiProperty({ example: true }) status: boolean;
  @ApiProperty({ example: false }) isDeleted: boolean;
  @ApiProperty({ format: 'date-time' }) createdAt: Date;
  @ApiProperty({ format: 'date-time' }) updatedAt: Date;
}
