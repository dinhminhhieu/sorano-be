import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

/**
 * Response shape của Announcement. Khớp với Prisma model `Announcement`.
 */
export class AnnouncementDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({ example: 'Bảo trì hệ thống chủ nhật' })
  title: string;

  @ApiProperty({ example: 'Hệ thống sẽ bảo trì từ 2h-4h sáng...' })
  content: string;

  @ApiPropertyOptional({
    nullable: true,
    enum: ['info', 'warning', 'success', 'danger'],
    example: 'info',
  })
  type: string | null;

  @ApiPropertyOptional({
    nullable: true,
    enum: ['all', 'premium', 'free'],
    example: 'all',
  })
  audience: string | null;

  @ApiProperty({ example: false })
  isPinned: boolean;

  @ApiProperty({ example: true })
  isActive: boolean;

  @ApiPropertyOptional({ format: 'date-time', nullable: true })
  startAt: Date | null;

  @ApiPropertyOptional({ format: 'date-time', nullable: true })
  endAt: Date | null;

  @ApiPropertyOptional({ nullable: true })
  createdBy: string | null;

  @ApiProperty({ format: 'date-time' })
  createdAt: Date;

  @ApiProperty({ format: 'date-time' })
  updatedAt: Date;
}
