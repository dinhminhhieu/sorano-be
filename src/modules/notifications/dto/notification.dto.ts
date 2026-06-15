import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { NotificationType } from '@prisma/client';

/** Response shape của Notification (in-app). Khớp Prisma model `Notification`. */
export class NotificationDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({ enum: NotificationType, enumName: 'NotificationType' })
  type: NotificationType;

  @ApiProperty({ example: 'Bạn vừa đạt chuỗi 7 ngày!' })
  title: string;

  @ApiProperty()
  body: string;

  @ApiPropertyOptional({ nullable: true })
  imageUrl: string | null;

  @ApiPropertyOptional({
    nullable: true,
    type: 'object',
    additionalProperties: true,
    description: 'Payload phụ: deeplink, params...',
  })
  data: unknown;

  @ApiProperty({ example: false })
  isRead: boolean;

  @ApiPropertyOptional({ format: 'date-time', nullable: true })
  readAt: Date | null;

  @ApiProperty({ format: 'date-time' })
  createdAt: Date;
}
