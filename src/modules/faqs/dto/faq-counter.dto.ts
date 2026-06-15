import { ApiProperty } from '@nestjs/swagger';

/** Kết quả trả về sau khi tăng lượt xem FAQ. */
export class FaqCounterDto {
  @ApiProperty({ example: 42 })
  viewCount: number;
}
