import {
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  IsUrl,
  MaxLength,
  Min,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';

export class CreateReadingPassageDto {
  @ApiProperty({ example: 'A trip to London' })
  @IsString()
  @MaxLength(255)
  @Transform(({ value }) => value?.trim())
  title: string;

  @ApiProperty({ example: 'Full passage content...' })
  @IsString()
  content: string;

  @ApiPropertyOptional({ example: 'Bản dịch tiếng Việt' })
  @IsOptional()
  @IsString()
  translation?: string;

  @ApiPropertyOptional({ example: 'https://res.cloudinary.com/.../passage.mp3' })
  @IsOptional()
  @IsUrl()
  audioUrl?: string;

  @ApiPropertyOptional({ example: 'https://res.cloudinary.com/.../passage.png' })
  @IsOptional()
  @IsUrl()
  imageUrl?: string;

  @ApiPropertyOptional({ example: 'BBC News 2023-04-01' })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  source?: string;

  @ApiPropertyOptional({ example: 0, default: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  wordCount?: number;

  @ApiPropertyOptional({ example: 0, default: 0, description: 'Phút ước tính' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  readingTime?: number;

  @ApiPropertyOptional({ format: 'uuid' })
  @IsOptional()
  @IsUUID()
  levelId?: string;

  @ApiPropertyOptional({ format: 'uuid' })
  @IsOptional()
  @IsUUID()
  topicId?: string;
}
