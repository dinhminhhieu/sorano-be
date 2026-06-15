import { ApiProperty } from '@nestjs/swagger';
import { Allow } from 'class-validator';

export class ImportQuestionsDto {
  // File Excel (.xlsx). Multer extract qua FileInterceptor.
  @ApiProperty({
    type: 'string',
    format: 'binary',
    description:
      'File Excel (.xlsx) chứa question. Cột: exerciseId|testSectionId*, type*, content*, ' +
      'translation, explanation, imageUrl, audioUrl, videoUrl, hint, points, difficultyId, ' +
      'order, correctAnswer, option1..option6, correctOptions.',
  })
  @Allow()
  file: any;
}

export class ImportQuestionErrorDto {
  @ApiProperty({
    example: 5,
    description: 'Số dòng (bắt đầu từ 2 — dòng 1 là header)',
  })
  row: number;

  @ApiProperty({ example: 'type "MULTIPLE" không hợp lệ' })
  message: string;
}

export class ImportQuestionResultDto {
  @ApiProperty({
    example: 100,
    description: 'Tổng số dòng dữ liệu trong Excel',
  })
  totalRows: number;

  @ApiProperty({ example: 90, description: 'Số question insert thành công' })
  created: number;

  @ApiProperty({
    example: 10,
    description: 'Số dòng bị skip (lỗi validate)',
  })
  skipped: number;

  @ApiProperty({ type: [ImportQuestionErrorDto] })
  errors: ImportQuestionErrorDto[];
}
