import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsBoolean,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

export class CreateEmailTemplateDto {
  @ApiProperty({ example: 'Welcome', description: 'Tên gợi nhớ của mẫu' })
  @IsString()
  @MinLength(1)
  @MaxLength(150)
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  name: string;

  @ApiProperty({ example: 'Chào mừng bạn đến với Sorano 🎉' })
  @IsString()
  @MinLength(1)
  @MaxLength(255)
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  subject: string;

  @ApiProperty({
    example: '<p>Xin chào,</p><p>Cảm ơn bạn đã đăng ký...</p>',
    description: 'Nội dung HTML từ rich text editor',
  })
  @IsString()
  @MinLength(1)
  body: string;

  @ApiPropertyOptional({ example: 'Gửi cho user mới đăng ký' })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  description?: string;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
