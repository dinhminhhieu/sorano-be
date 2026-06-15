import { ApiProperty } from '@nestjs/swagger';

/** Số lượng chưa đọc (notifications / announcements). */
export class UnreadCountDto {
  @ApiProperty({ example: 5 })
  unread: number;
}
