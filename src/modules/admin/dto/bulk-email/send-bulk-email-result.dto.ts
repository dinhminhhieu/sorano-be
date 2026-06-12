import { ApiProperty } from '@nestjs/swagger';

export class SendBulkEmailResultDto {
  @ApiProperty({
    format: 'uuid',
    description: 'ID nhóm — dùng để query lại logs bằng batchId',
  })
  batchId: string;

  @ApiProperty({ example: 30, description: 'Tổng số recipients được resolve' })
  total: number;

  @ApiProperty({ example: 28, description: 'Số email gửi thành công' })
  sent: number;

  @ApiProperty({
    example: 2,
    description: 'Số email lỗi (xem chi tiết trong logs)',
  })
  failed: number;
}
