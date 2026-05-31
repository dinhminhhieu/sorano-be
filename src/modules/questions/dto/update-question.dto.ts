import { PartialType } from '@nestjs/swagger';
import { CreateQuestionDto } from './create-question.dto';

/**
 * Update sẽ:
 *  - Update các field cơ bản nếu được cung cấp.
 *  - Nếu `options` được cung cấp (mảng) → REPLACE toàn bộ options hiện có.
 *  - Nếu `options` không có trong payload → giữ nguyên options cũ.
 */
export class UpdateQuestionDto extends PartialType(CreateQuestionDto) {}
