import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { EmailStatus } from '@prisma/client';

export class EmailLogDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({
    format: 'uuid',
    description: 'ID group các email gửi cùng 1 lần (1 lần POST = 1 batch)',
  })
  batchId: string;

  @ApiPropertyOptional({
    format: 'uuid',
    nullable: true,
    description: 'null khi gửi tới email nhập tay (không gắn user)',
  })
  recipientUserId: string | null;

  @ApiProperty({ example: 'student@example.com' })
  recipientEmail: string;

  @ApiProperty({ example: 'Thông báo lịch học tuần này' })
  subject: string;

  @ApiProperty({ description: 'HTML body đã gửi' })
  body: string;

  @ApiProperty({ enum: EmailStatus, enumName: 'EmailStatus' })
  status: EmailStatus;

  @ApiPropertyOptional({
    nullable: true,
    description: 'Lý do failed (nếu status=FAILED)',
  })
  errorMessage: string | null;

  @ApiProperty({ format: 'uuid', description: 'Admin đã bấm nút gửi' })
  sentByAdminId: string;

  @ApiProperty({ format: 'date-time' })
  createdAt: Date;
}
