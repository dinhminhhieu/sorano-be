import { ApiProperty } from '@nestjs/swagger';
import { Allow } from 'class-validator';

export class ImportGrammarLessonsDto {
  // File Excel (.xlsx). Multer extract qua FileInterceptor.
  @ApiProperty({
    type: 'string',
    format: 'binary',
    description:
      'File Excel (.xlsx) chứa grammar lesson. Cột: categorySlug*, title*, slug*, content*, summary, order, xpReward, cefrLevel.',
  })
  @Allow()
  file: any;
}

export class ImportGrammarLessonErrorDto {
  @ApiProperty({
    example: 5,
    description: 'Số dòng (bắt đầu từ 2 — dòng 1 là header)',
  })
  row: number;

  @ApiProperty({ example: 'categorySlug "verb-tenses" không tồn tại' })
  message: string;
}

export class ImportGrammarLessonResultDto {
  @ApiProperty({
    example: 100,
    description: 'Tổng số dòng dữ liệu trong Excel',
  })
  totalRows: number;

  @ApiProperty({ example: 90, description: 'Số lesson insert thành công' })
  created: number;

  @ApiProperty({
    example: 10,
    description: 'Số dòng bị skip (trùng slug hoặc lỗi validate)',
  })
  skipped: number;

  @ApiProperty({ type: [ImportGrammarLessonErrorDto] })
  errors: ImportGrammarLessonErrorDto[];
}
