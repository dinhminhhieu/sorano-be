import { ApiProperty } from '@nestjs/swagger';
import { ArrayMaxSize, ArrayMinSize, IsArray, IsUUID } from 'class-validator';
import { VocabularyDto } from './vocabulary.dto';

export class TranslateBatchDto {
  @ApiProperty({
    type: [String],
    format: 'uuid',
    example: ['uuid1', 'uuid2'],
    description: 'Danh sách Vocabulary ID cần AI dịch sang tiếng Việt',
  })
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(100)
  @IsUUID(undefined, { each: true })
  vocabularyIds: string[];
}

export class TranslateBatchResultDto {
  @ApiProperty({ example: 8, description: 'Số definition được dịch' })
  translated: number;

  @ApiProperty({ example: 0, description: 'Số definition thất bại' })
  failed: number;

  @ApiProperty({
    type: [VocabularyDto],
    description: 'Vocab đã được update translation, kèm meanings + definitions',
  })
  items: VocabularyDto[];
}
