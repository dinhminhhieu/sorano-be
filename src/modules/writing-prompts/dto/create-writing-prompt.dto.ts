import {
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';

export class CreateWritingPromptDto {
  @ApiProperty({ example: 'Describe your hometown' })
  @IsString()
  @MaxLength(255)
  @Transform(({ value }) => value?.trim())
  title: string;

  @ApiProperty({ example: 'Write an essay about your hometown...' })
  @IsString()
  promptText: string;

  @ApiPropertyOptional({ example: 'Hãy viết bài luận về quê hương bạn.' })
  @IsOptional()
  @IsString()
  translation?: string;

  @ApiPropertyOptional({ example: 'Sample answer...' })
  @IsOptional()
  @IsString()
  sampleAnswer?: string;

  @ApiPropertyOptional({
    example: 'essay',
    description: 'essay, email, letter, report...',
  })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  type?: string;

  @ApiPropertyOptional({ example: 50, default: 50 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  minWords?: number;

  @ApiPropertyOptional({ example: 500, default: 500 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  maxWords?: number;

  @ApiPropertyOptional({ example: 30, description: 'Phút', nullable: true })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  timeLimit?: number;

  @ApiPropertyOptional({ example: 1, default: 1, description: '1-5' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(5)
  difficulty?: number;
}
