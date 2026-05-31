import { ApiProperty } from '@nestjs/swagger';

/**
 * Response shape của 1 XPRedemption (1 lần đổi XP → coin). Khớp Prisma model.
 */
export class XPRedemptionDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({ format: 'uuid' })
  userId: string;

  @ApiProperty({ example: 100 })
  xpSpent: number;

  @ApiProperty({ example: 10 })
  coinsGained: number;

  @ApiProperty({
    example: 10,
    description: 'Tỉ giá tại thời điểm đổi (vd 10 XP = 1 coin → rate=10)',
  })
  rate: number;

  @ApiProperty({ format: 'date-time' })
  createdAt: Date;
}
