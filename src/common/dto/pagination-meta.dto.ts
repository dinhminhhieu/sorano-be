import { ApiProperty } from '@nestjs/swagger';

export class PaginationMetaDto {
  @ApiProperty({ example: 123, description: 'Tổng số bản ghi' })
  total: number;

  @ApiProperty({ example: 1, description: 'Trang hiện tại (bắt đầu từ 1)' })
  page: number;

  @ApiProperty({ example: 20, description: 'Số bản ghi mỗi trang' })
  limit: number;
}
