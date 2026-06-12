import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsInt,
  IsOptional,
  IsString,
  MaxLength,
  NotEquals,
} from 'class-validator';

export class AdjustXpDto {
  @ApiProperty({
    example: 200,
    description:
      'Dương = cộng vào cả totalXp + spendableXp. Âm = chỉ trừ spendableXp (totalXp chỉ tăng theo nguyên tắc).',
  })
  @Type(() => Number)
  @IsInt()
  @NotEquals(0)
  amount: number;

  @ApiPropertyOptional({
    example: 'Bonus 200xp for survey participation',
    description: 'Ghi chú lý do (lưu vào XPTransaction.reason)',
  })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  note?: string;
}
