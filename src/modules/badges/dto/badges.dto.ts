import { ApiProperty } from '@nestjs/swagger';

/** Gộp các badge "chưa đọc" để FE poll trong 1 request thay vì nhiều endpoint. */
export class BadgesDto {
  @ApiProperty({ example: 3, description: 'Số notification chưa đọc' })
  notifications: number;

  @ApiProperty({
    example: 2,
    description: 'Số announcement đang hiển thị mà user chưa đọc',
  })
  announcements: number;

  @ApiProperty({
    example: 5,
    description: 'Tổng = notifications + announcements (cho badge icon app)',
  })
  total: number;
}
