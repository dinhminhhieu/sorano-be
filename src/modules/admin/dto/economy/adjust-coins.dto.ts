import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsInt,
  IsOptional,
  IsString,
  MaxLength,
  NotEquals,
} from 'class-validator';

export class AdjustCoinsDto {
  @ApiProperty({
    example: 100,
    description: 'Dương = cộng coin, âm = trừ coin. Không được = 0.',
  })
  @Type(() => Number)
  @IsInt()
  @NotEquals(0)
  amount: number;

  @ApiPropertyOptional({
    example: 'Compensation for downtime 2026-05-29',
    description: 'Ghi chú lý do (lưu vào CoinTransaction.reason metadata)',
  })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  note?: string;
}
