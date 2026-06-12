import { ApiProperty } from '@nestjs/swagger';
import { Allow } from 'class-validator';

export class ImportVocabulariesDto {
  // File Excel (.xlsx). Multer extract qua FileInterceptor.
  @ApiProperty({
    type: 'string',
    format: 'binary',
    description: 'File Excel (.xlsx) chứa từ vựng. Xem cấu trúc cột ở spec.',
  })
  @Allow()
  file: any;
}

export class ImportErrorDto {
  @ApiProperty({
    example: 5,
    description: 'Số dòng (bắt đầu từ 2 — dòng 1 là header)',
  })
  row: number;

  @ApiProperty({ example: 'Topic slug "travel" không tồn tại' })
  message: string;
}

export class ImportResultDto {
  @ApiProperty({
    example: 100,
    description: 'Tổng số dòng dữ liệu trong Excel',
  })
  totalRows: number;

  @ApiProperty({ example: 85, description: 'Số vocab insert thành công' })
  created: number;

  @ApiProperty({
    example: 15,
    description: 'Số dòng bị skip (trùng word+topic hoặc lỗi validate)',
  })
  skipped: number;

  @ApiProperty({ type: [ImportErrorDto] })
  errors: ImportErrorDto[];
}
