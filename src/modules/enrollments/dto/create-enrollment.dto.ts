import { IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateEnrollmentDto {
  @ApiProperty({ format: 'uuid', description: 'ID của course muốn đăng ký' })
  @IsUUID()
  courseId: string;
}
