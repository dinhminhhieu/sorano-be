import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { MediaType } from '@prisma/client';

export class MediaDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({ example: 'https://res.cloudinary.com/<cloud>/.../image.png' })
  url: string;

  @ApiPropertyOptional({ nullable: true })
  thumbnailUrl: string | null;

  @ApiProperty({ enum: MediaType, enumName: 'MediaType' })
  type: MediaType;

  @ApiPropertyOptional({ nullable: true, example: 'avatar.png' })
  filename: string | null;

  @ApiPropertyOptional({ nullable: true, example: 'image/png' })
  mimeType: string | null;

  @ApiPropertyOptional({
    nullable: true,
    example: 102400,
    description: 'bytes',
  })
  size: number | null;

  @ApiPropertyOptional({ nullable: true, example: 800 })
  width: number | null;

  @ApiPropertyOptional({ nullable: true, example: 600 })
  height: number | null;

  @ApiPropertyOptional({ nullable: true, description: 'seconds (audio/video)' })
  duration: number | null;

  @ApiPropertyOptional({ nullable: true, example: 'cloudinary' })
  storage: string | null;

  @ApiPropertyOptional({ nullable: true, example: 'sorano' })
  bucket: string | null;

  @ApiPropertyOptional({
    nullable: true,
    example: 'sorano/avatars/abc123',
    description: 'Public ID của Cloudinary (dùng để xoá)',
  })
  path: string | null;

  @ApiPropertyOptional({ nullable: true, format: 'uuid' })
  uploadedById: string | null;

  @ApiProperty({ format: 'date-time' })
  createdAt: Date;
}
