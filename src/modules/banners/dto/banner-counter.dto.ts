import { ApiProperty } from '@nestjs/swagger';

/** Kết quả trả về sau khi ghi nhận lượt view/click banner. */
export class BannerCounterDto {
  @ApiProperty({ example: 10 })
  viewCount: number;

  @ApiProperty({ example: 3 })
  clickCount: number;
}
