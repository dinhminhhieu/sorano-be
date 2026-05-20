import { ApiProperty } from '@nestjs/swagger';
import { Allow } from 'class-validator';
import { VocabularyDto } from './vocabulary.dto';

export class ImportFromWordsDto {
  @ApiProperty({
    type: 'string',
    format: 'binary',
    description:
      'File Excel (.xlsx). Cột: word (bắt buộc), topicSlug (bắt buộc), cefrLevel?, translation?',
  })
  @Allow()
  file: any;
}

export class ImportFromWordsErrorDto {
  @ApiProperty({ example: 5, description: 'Số dòng (header = dòng 1)' })
  row: number;

  @ApiProperty({ example: 'asdfgh' })
  word: string;

  @ApiProperty({ example: 'Dictionary 404 — từ không tồn tại' })
  reason: string;
}

export class ImportFromWordsResultDto {
  @ApiProperty({ example: 10 })
  totalWords: number;

  @ApiProperty({ example: 8, description: 'Số vocab tạo mới thành công' })
  imported: number;

  @ApiProperty({
    example: 2,
    description: 'Số từ bị skip (404, đã tồn tại, lỗi khác)',
  })
  skipped: number;

  @ApiProperty({ type: [ImportFromWordsErrorDto] })
  errors: ImportFromWordsErrorDto[];

  @ApiProperty({
    type: [VocabularyDto],
    description:
      'Danh sách vocab vừa import (kèm meanings + definitions, translation = null).',
  })
  items: VocabularyDto[];
}
