import {
  ArrayMinSize,
  IsArray,
  IsOptional,
  IsString,
  IsUrl,
  IsUUID,
  Matches,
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

  @ApiPropertyOptional({ example: 'thư viện', description: 'Dịch nhanh sang tiếng Việt' })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  translation?: string;

  @ApiPropertyOptional({ example: '/ˈlaɪ.brər.i/', description: 'IPA phonetic' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  phonetic?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUrl()
  imageUrl?: string;

  @ApiPropertyOptional({ description: 'Audio giọng Mỹ' })
  @IsOptional()
  @IsUrl()
  audioUrlUs?: string;

  @ApiPropertyOptional({ description: 'Audio giọng Anh' })
  @IsOptional()
  @IsUrl()
  audioUrlUk?: string;

  @ApiPropertyOptional({ description: 'Audio giọng Úc' })
  @IsOptional()
  @IsUrl()
  audioUrlAu?: string;

  @ApiPropertyOptional({
    example: 'A1',
    description: 'CEFR level (A1/A2/B1/B2/C1/C2) — denormalize từ Level.cefrLevel để query nhanh',
  })
  @IsOptional()
  @IsString()
  @Matches(/^(A1|A2|B1|B2|C1|C2)$/, {
    message: 'cefrLevel phải là một trong A1, A2, B1, B2, C1, C2',
  })
  cefrLevel?: string;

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
