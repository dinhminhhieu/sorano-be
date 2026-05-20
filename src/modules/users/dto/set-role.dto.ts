import { IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Role } from '../../../common/constants/roles.constant';

export class SetRoleDto {
  @ApiProperty({
    enum: Role,
    enumName: 'Role',
    example: Role.USER,
    description: 'Role mới của user',
  })
  @IsEnum(Role, { message: 'Role không hợp lệ' })
  role: Role;
}
