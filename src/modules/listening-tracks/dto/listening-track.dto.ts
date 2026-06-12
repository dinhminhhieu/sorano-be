import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { AccentType } from '@prisma/client';

/**
 * Response shape của ListeningTrack. Khớp với Prisma model `ListeningTrack`.
 */
export class ListeningTrackDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({ example: 'Daily conversation at the café' })
  title: string;

  @ApiProperty({ example: 'https://res.cloudinary.com/.../track.mp3' })
  audioUrl: string;

  @ApiPropertyOptional({ nullable: true })
  transcript: string | null;

  @ApiPropertyOptional({ nullable: true })
  translation: string | null;

  @ApiPropertyOptional({ nullable: true })
  subtitleUrl: string | null;

  @ApiPropertyOptional({ nullable: true })
  imageUrl: string | null;

  @ApiProperty({ example: 0, description: 'Duration tính theo giây' })
  duration: number;

  @ApiProperty({
    enum: AccentType,
    enumName: 'AccentType',
    example: AccentType.US,
  })
  accent: AccentType;

  @ApiProperty({ example: 1 })
  speakerCount: number;

  @ApiPropertyOptional({ format: 'uuid', nullable: true })
  levelId: string | null;

  @ApiPropertyOptional({ format: 'uuid', nullable: true })
  topicId: string | null;

  @ApiProperty({ example: true })
  status: boolean;

  @ApiProperty({ example: false })
  isDeleted: boolean;

  @ApiProperty({ format: 'date-time' })
  createdAt: Date;

  @ApiProperty({ format: 'date-time' })
  updatedAt: Date;
}
