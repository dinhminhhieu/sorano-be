import {
  IsBoolean,
  IsDateString,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';

export class CreateNewsDto {
  @ApiProperty({ example: '5 mẹo ghi nhớ từ vựng lâu hơn gấp 3 lần' })
  @IsString()
  @MaxLength(255)
  @Transform(({ value }) => value?.trim())
  title: string;

  @ApiProperty({
    example: 'Học từ vựng mãi không nhớ? Áp dụng 5 nguyên tắc khoa học sau.',
  })
  @IsString()
  summary: string;

  @ApiProperty({
    example: '<p>Nội dung bài viết dạng <strong>HTML</strong>...</p>',
    description: 'Nội dung HTML (soạn bằng Tiptap ở admin)',
  })
  @IsString()
  content: string;

  @ApiProperty({ example: 'https://res.cloudinary.com/.../news.png' })
  @IsString()
  imageUrl: string;

  @ApiProperty({ example: 'Từ vựng' })
  @IsString()
  @MaxLength(100)
  @Transform(({ value }) => value?.trim())
  category: string;

  @ApiProperty({ example: 'Sorano Team' })
  @IsString()
  @MaxLength(100)
  @Transform(({ value }) => value?.trim())
  author: string;

  @ApiPropertyOptional({
    format: 'date-time',
    description: 'Thời điểm phát hành (mặc định: hiện tại)',
  })
  @IsOptional()
  @IsDateString()
  publishedAt?: string;

  @ApiPropertyOptional({ example: true, default: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
