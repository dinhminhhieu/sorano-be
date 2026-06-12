import { IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class StartTestAttemptDto {
  @ApiProperty({ format: 'uuid', description: 'ID của test muốn làm' })
  @IsUUID()
  testId: string;
}
