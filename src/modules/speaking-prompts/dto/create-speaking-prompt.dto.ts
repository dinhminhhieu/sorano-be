import {
  IsInt,
  IsOptional,
  IsString,
  IsUrl,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';

export class CreateSpeakingPromptDto {
  @ApiProperty({ example: 'Introduce yourself' })
  @IsString()
  @MaxLength(255)
  @Transform(({ value }) => value?.trim())
  title: string;

  @ApiProperty({ example: 'Please introduce yourself in 30 seconds.' })
  @IsString()
  promptText: string;

  @ApiPropertyOptional({ example: 'Hãy giới thiệu về bản thân.' })
  @IsOptional()
  @IsString()
  translation?: string;

  @ApiPropertyOptional({ example: 'https://res.cloudinary.com/.../sample.mp3' })
  @IsOptional()
  @IsUrl()
  sampleAudioUrl?: string;

  @ApiPropertyOptional({ example: 'https://res.cloudinary.com/.../scene.png' })
  @IsOptional()
  @IsUrl()
  imageUrl?: string;

  @ApiPropertyOptional({ example: 'Job interview' })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  context?: string;

  @ApiPropertyOptional({ example: 1, default: 1, description: '1-5' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(5)
  difficulty?: number;

  @ApiPropertyOptional({ example: 60, default: 60, description: 'Giây' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  maxDuration?: number;

  @ApiPropertyOptional({ example: 5, default: 5, description: 'Giây' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  minDuration?: number;
}
