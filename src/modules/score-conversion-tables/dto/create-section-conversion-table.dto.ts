import {
  IsEnum,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { SectionResultType } from '@prisma/client';

export class CreateSectionConversionTableDto {
  @ApiProperty({ example: 'TOEIC Listening Standard 2023' })
  @IsString()
  @MaxLength(255)
  @Transform(({ value }) => value?.trim())
  name: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({
    enum: SectionResultType,
    enumName: 'SectionResultType',
    example: SectionResultType.NUMBER,
  })
  @IsEnum(SectionResultType)
  resultType: SectionResultType;

  @ApiPropertyOptional({
    format: 'uuid',
    description: 'FK Skill — filter UI để admin tìm bảng phù hợp với skill',
  })
  @IsOptional()
  @IsUUID()
  skillId?: string;
}
