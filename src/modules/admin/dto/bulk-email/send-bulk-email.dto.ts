import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  ArrayMinSize,
  ArrayUnique,
  IsArray,
  IsEnum,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  MinLength,
  ValidateIf,
} from 'class-validator';

export enum EmailTargetType {
  USER_IDS = 'USER_IDS',
  ALL_USERS = 'ALL_USERS',
}

export class SendBulkEmailDto {
  @ApiProperty({
    enum: EmailTargetType,
    enumName: 'EmailTargetType',
    description:
      'USER_IDS: gửi cho danh sách user cụ thể. ALL_USERS: gửi cho toàn bộ user active.',
  })
  @IsEnum(EmailTargetType)
  target: EmailTargetType;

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
