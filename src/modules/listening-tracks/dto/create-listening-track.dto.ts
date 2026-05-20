import {
  IsEnum,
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
import { AccentType } from '@prisma/client';

export class CreateListeningTrackDto {
  @ApiProperty({ example: 'Daily conversation at the café' })
  @IsString()
  @MaxLength(255)
  @Transform(({ value }) => value?.trim())
  title: string;

  @ApiProperty({ example: 'https://res.cloudinary.com/.../track.mp3' })
  @IsUrl()
  audioUrl: string;

  @ApiPropertyOptional({ example: 'Full transcript text...' })
  @IsOptional()
  @IsString()
  transcript?: string;

  @ApiPropertyOptional({ example: 'Bản dịch tiếng Việt' })
  @IsOptional()
  @IsString()
  translation?: string;

  @ApiPropertyOptional({ example: 'https://res.cloudinary.com/.../subtitle.vtt' })
  @IsOptional()
  @IsUrl()
  subtitleUrl?: string;

  @ApiPropertyOptional({ example: 'https://res.cloudinary.com/.../cover.png' })
  @IsOptional()
  @IsUrl()
  imageUrl?: string;

  @ApiPropertyOptional({ example: 0, default: 0, description: 'Giây' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  duration?: number;

  @ApiPropertyOptional({
    enum: AccentType,
    enumName: 'AccentType',
    default: AccentType.US,
  })
  @IsOptional()
  @IsEnum(AccentType)
  accent?: AccentType;

  @ApiPropertyOptional({ example: 1, default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  speakerCount?: number;

  @ApiPropertyOptional({ format: 'uuid' })
  @IsOptional()
  @IsUUID()
  levelId?: string;

  @ApiPropertyOptional({ format: 'uuid' })
  @IsOptional()
  @IsUUID()
  topicId?: string;
}
