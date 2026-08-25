import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import {
  ArrayMinSize,
  ArrayUnique,
  IsArray,
  IsEmail,
  IsEnum,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  MinLength,
  ValidateIf,
} from 'class-validator';

export enum EmailTargetType {
  EMAILS = 'EMAILS', // gửi tới danh sách địa chỉ nhập tay
  USER_IDS = 'USER_IDS', // gửi cho danh sách user cụ thể
  ROLE = 'ROLE', // gửi cho toàn bộ user theo role
  LEVEL = 'LEVEL', // gửi cho toàn bộ user theo cấp độ (levelId)
  ALL_USERS = 'ALL_USERS', // gửi cho toàn bộ user active
}

export class SendBulkEmailDto {
  @ApiProperty({
    enum: EmailTargetType,
    enumName: 'EmailTargetType',
    description:
      'EMAILS: danh sách email nhập tay. USER_IDS: user cụ thể. ROLE: theo role. LEVEL: theo levelId. ALL_USERS: toàn bộ user active.',
  })
  @IsEnum(EmailTargetType)
  target: EmailTargetType;

  @ApiPropertyOptional({
    type: [String],
    description: 'Bắt buộc khi target=EMAILS. Mảng địa chỉ email nhập tay.',
    example: ['a@example.com', 'b@example.com'],
  })
  @ValidateIf((o: SendBulkEmailDto) => o.target === EmailTargetType.EMAILS)
  @IsArray()
  @ArrayMinSize(1)
  @ArrayUnique()
  @IsEmail({}, { each: true })
  @IsOptional()
  emails?: string[];

  @ApiPropertyOptional({
    type: [String],
    format: 'uuid',
    description: 'Bắt buộc khi target=USER_IDS. Mảng userId muốn nhận email.',
  })
  @ValidateIf((o: SendBulkEmailDto) => o.target === EmailTargetType.USER_IDS)
  @IsArray()
  @ArrayMinSize(1)
  @ArrayUnique()
  @IsUUID('4', { each: true })
  @IsOptional()
  userIds?: string[];

  @ApiPropertyOptional({
    enum: Role,
    enumName: 'Role',
    description:
      'Bắt buộc khi target=ROLE. Gửi cho mọi user active có role này.',
  })
  @ValidateIf((o: SendBulkEmailDto) => o.target === EmailTargetType.ROLE)
  @IsEnum(Role)
  @IsOptional()
  role?: Role;

  @ApiPropertyOptional({
    format: 'uuid',
    description:
      'Bắt buộc khi target=LEVEL. Gửi cho mọi user active có levelId này.',
  })
  @ValidateIf((o: SendBulkEmailDto) => o.target === EmailTargetType.LEVEL)
  @IsUUID('4')
  @IsOptional()
  levelId?: string;

  @ApiProperty({
    example: 'Thông báo lịch học tuần này',
    description: 'Tiêu đề email',
  })
  @IsString()
  @MinLength(1)
  @MaxLength(255)
  subject: string;

  @ApiProperty({
    example: '<p>Chào bạn,</p><p>Tuần này...</p>',
    description: 'Nội dung HTML từ rich text editor (FE)',
  })
  @IsString()
  @MinLength(1)
  htmlBody: string;
}
