import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

/**
 * Response shape của 1 CoinTransaction. Khớp Prisma model.
 */
export class CoinTransactionDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({ format: 'uuid' })
  userId: string;

  @ApiProperty({
    example: -50,
    description: 'Dương = nhận, âm = tiêu',
  })
  amount: number;

  @ApiProperty({
    example: 'unlock_test',
    description: 'redeem_xp | unlock_test | achievement | admin_adjust | ...',
  })
  reason: string;

  @ApiPropertyOptional({
    nullable: true,
    description: 'ID đối tượng liên quan (vd testId khi unlock_test)',
  })
  refId: string | null;

  @ApiProperty({ example: 120, description: 'Số dư coin sau giao dịch' })
  balance: number;

  @ApiProperty({ format: 'date-time' })
  createdAt: Date;
}
