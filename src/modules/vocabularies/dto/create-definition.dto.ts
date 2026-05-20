import {
  IsInt,
  IsOptional,
  IsString,
  IsUrl,
  MaxLength,
  Min,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class CreateDefinitionDto {
  @ApiProperty({ example: 'a place where books are kept' })
  @IsString()
  @MaxLength(500)
  definition: string;

  @ApiPropertyOptional({ example: 'nơi cất giữ sách' })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  translation?: string;

  @ApiPropertyOptional({ example: 'The library is closed on Sundays.' })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  example?: string;

  @ApiPropertyOptional({ example: 'Thư viện đóng cửa vào chủ nhật.' })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  exampleTranslation?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUrl()
  exampleAudioUrl?: string;

  @ApiPropertyOptional({ example: 0, default: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  order?: number;
}
