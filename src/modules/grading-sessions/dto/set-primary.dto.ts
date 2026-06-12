import { IsBoolean } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class SetPrimaryDto {
  @ApiProperty({ example: true })
  @IsBoolean()
  isPrimary: boolean;
}
