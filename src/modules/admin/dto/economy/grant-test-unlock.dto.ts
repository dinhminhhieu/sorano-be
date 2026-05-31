import { ApiProperty } from '@nestjs/swagger';
import { IsUUID } from 'class-validator';

export class GrantTestUnlockDto {
  @ApiProperty({ format: 'uuid', description: 'User được cấp unlock' })
  @IsUUID()
  userId: string;

  @ApiProperty({ format: 'uuid', description: 'Test được cấp unlock' })
  @IsUUID()
  testId: string;
}
