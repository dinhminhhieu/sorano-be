import { ApiProperty } from '@nestjs/swagger';

/**
 * Response shape của 1 TestUnlock. Khớp Prisma model.
 */
export class TestUnlockDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({ format: 'uuid' })
  userId: string;

  @ApiProperty({ format: 'uuid' })
  testId: string;

  @ApiProperty({
    example: 50,
    description: 'Số coin đã trừ; 0 nếu admin grant miễn phí',
  })
  coinSpent: number;

  @ApiProperty({ format: 'date-time' })
  createdAt: Date;
}
