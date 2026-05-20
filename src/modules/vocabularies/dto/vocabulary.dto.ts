import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { PartOfSpeech } from '@prisma/client';

export class DefinitionDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty()
  definition: string;

  @ApiPropertyOptional({ nullable: true })
  translation: string | null;

  @ApiPropertyOptional({ nullable: true })
  example: string | null;

  @ApiPropertyOptional({ nullable: true })
  exampleTranslation: string | null;

  @ApiPropertyOptional({ nullable: true })
  exampleAudioUrl: string | null;

  @ApiProperty({ example: 0 })
  order: number;
}

export class MeaningDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({ enum: PartOfSpeech, enumName: 'PartOfSpeech' })
  partOfSpeech: PartOfSpeech;

  @ApiProperty({ type: [String], example: [] })
  synonyms: string[];

  @ApiProperty({ type: [String], example: [] })
  antonyms: string[];

  @ApiProperty({ example: 0 })
  order: number;

  @ApiProperty({ type: [DefinitionDto] })
  definitions: DefinitionDto[];
}

/**
 * Response shape của Vocabulary. Khớp Prisma `Vocabulary` + nested `meanings.definitions`.
 */
export class VocabularyDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({ format: 'uuid' })
  topicId: string;

  @ApiProperty({ example: 'library' })
  word: string;

  @ApiPropertyOptional({ nullable: true })
  translation: string | null;

  @ApiPropertyOptional({ nullable: true })
  phonetic: string | null;

  @ApiPropertyOptional({ nullable: true })
  imageUrl: string | null;

  @ApiPropertyOptional({ nullable: true })
  audioUrlUs: string | null;

  @ApiPropertyOptional({ nullable: true })
  audioUrlUk: string | null;

  @ApiPropertyOptional({ nullable: true })
  audioUrlAu: string | null;

  @ApiPropertyOptional({ nullable: true, example: 'A1' })
  cefrLevel: string | null;

  @ApiProperty({ example: true })
  status: boolean;

  @ApiProperty({ example: false })
  isDeleted: boolean;

  @ApiProperty({ format: 'date-time' })
  createdAt: Date;

  @ApiProperty({ format: 'date-time' })
  updatedAt: Date;

  @ApiPropertyOptional({
    type: [MeaningDto],
    description: 'Chỉ trả về ở endpoint detail',
  })
  meanings?: MeaningDto[];
}
