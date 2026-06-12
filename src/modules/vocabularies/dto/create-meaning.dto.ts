import {
  ArrayMaxSize,
  IsArray,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Min,
  ValidateNested,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { PartOfSpeech } from '@prisma/client';
import { CreateDefinitionDto } from './create-definition.dto';

export class CreateMeaningDto {
  @ApiProperty({ enum: PartOfSpeech, enumName: 'PartOfSpeech' })
  @IsEnum(PartOfSpeech)
  partOfSpeech: PartOfSpeech;

  @ApiPropertyOptional({
    type: [String],
    example: ['big', 'huge'],
    description: 'Từ đồng nghĩa',
  })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(20)
  @IsString({ each: true })
  synonyms?: string[];

  @ApiPropertyOptional({ type: [String], example: ['small', 'tiny'] })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(20)
  @IsString({ each: true })
  antonyms?: string[];

  @ApiPropertyOptional({ example: 0, default: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  order?: number;

  @ApiProperty({
    type: [CreateDefinitionDto],
    description: 'Tối thiểu 1 định nghĩa',
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateDefinitionDto)
  definitions: CreateDefinitionDto[];
}
