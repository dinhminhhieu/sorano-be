import {
  IsBoolean,
  IsDateString,
  IsInt,
  IsOptional,
  IsString,
  IsUrl,
  MaxLength,
  Min,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';

export class CreateBannerDto {
  @ApiProperty({ example: 'Summer Sale 2026' })
  @IsString()
  @MaxLength(255)
  @Transform(({ value }) => value?.trim())
  title: string;

  @ApiProperty({ example: 'https://res.cloudinary.com/.../banner.png' })
  @IsUrl()
  imageUrl: string;

  @ApiPropertyOptional({ example: 'https://res.cloudinary.com/.../banner-mobile.png' })
  @IsOptional()
  @IsUrl()
  mobileImageUrl?: string;

  @ApiPropertyOptional({ example: 'Giảm 50% tất cả khoá học mùa hè' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({
    example: 'sorano://courses?promo=summer',
    description: 'URL hoặc deeplink',
  })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  link?: string;

  @ApiPropertyOptional({
    example: 'home_top',
    description: 'home_top / popup / sidebar...',
  })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  position?: string;

  @ApiPropertyOptional({ example: 0, default: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  order?: number;

  @ApiPropertyOptional({ format: 'date-time' })
  @IsOptional()
  @IsDateString()
  startAt?: string;

  @ApiPropertyOptional({ format: 'date-time' })
  @IsOptional()
  @IsDateString()
  endAt?: string;

  @ApiPropertyOptional({ example: true, default: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
