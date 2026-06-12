import { ApiProperty } from '@nestjs/swagger';
import { Allow } from 'class-validator';

export class ImportGrammarCategoriesDto {
  // File Excel (.xlsx). Multer extract qua FileInterceptor.
  @ApiProperty({
    type: 'string',
    format: 'binary',
    description:
      'File Excel (.xlsx) chứa grammar category. Cột: name*, slug*, description, order.',
  })
  @Allow()
  file: any;
}

export class ImportGrammarCategoryErrorDto {
  @ApiProperty({
    example: 5,
    description: 'Số dòng (bắt đầu từ 2 — dòng 1 là header)',
  })
  row: number;

  @ApiProperty({ example: 'slug "Verb Tenses" không hợp lệ (phải kebab-case)' })
  message: string;
}

export class ImportGrammarCategoryResultDto {
  @ApiProperty({ example: 50, description: 'Tổng số dòng dữ liệu trong Excel' })
  totalRows: number;

  @ApiProperty({ example: 45, description: 'Số category insert thành công' })
  created: number;

  @ApiProperty({
    example: 5,
    description: 'Số dòng bị skip (trùng name/slug hoặc lỗi validate)',
  })
  skipped: number;

  @ApiProperty({ type: [ImportGrammarCategoryErrorDto] })
  errors: ImportGrammarCategoryErrorDto[];
}
