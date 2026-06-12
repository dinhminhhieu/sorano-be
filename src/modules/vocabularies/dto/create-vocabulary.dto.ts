import {
  ArrayMinSize,
  IsArray,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  ValidateNested,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { CreateMeaningDto } from './create-meaning.dto';

export class CreateVocabularyDto {
  @ApiProperty({ format: 'uuid', description: 'Topic chứa từ vựng' })
  @IsUUID()
  topicId: string;

  @ApiProperty({ example: 'library', description: 'Từ tiếng Anh' })
  @IsString()
  @MaxLength(100)
  @Transform(({ value }) => value?.trim().toLowerCase())
  word: string;

  @ApiPropertyOptional({
    example: 'thư viện',
    description: 'Dịch nhanh sang tiếng Việt',
  })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  translation?: string;

  @ApiPropertyOptional({
    example: '/ˈlaɪ.brər.i/',
    description: 'IPA phonetic',
  })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  phonetic?: string;

  @ApiPropertyOptional()
  @IsOptional()
  imageUrl?: string;

  @ApiPropertyOptional({ description: 'Audio giọng Mỹ' })
  @IsOptional()
  audioUrlUs?: string;

  @ApiPropertyOptional({ description: 'Audio giọng Anh' })
  @IsOptional()
  audioUrlUk?: string;

  @ApiPropertyOptional({ description: 'Audio giọng Úc' })
  @IsOptional()
  audioUrlAu?: string;

  @ApiPropertyOptional({
    format: 'uuid',
    description: 'ID trình độ (Level)',
  })
  @IsOptional()
  @IsUUID()
  levelId?: string;

  @ApiPropertyOptional({
    type: [CreateMeaningDto],
    description:
      'Danh sách nghĩa của từ. Mỗi nghĩa gắn 1 partOfSpeech và nhiều definition.',
  })
  @IsOptional()
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => CreateMeaningDto)
  meanings?: CreateMeaningDto[];
}
