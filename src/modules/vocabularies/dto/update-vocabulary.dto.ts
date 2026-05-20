import { PartialType, OmitType } from '@nestjs/swagger';
import { CreateVocabularyDto } from './create-vocabulary.dto';

/**
 * Update chỉ cho phép sửa field cấp Vocabulary.
 * Sửa nested `meanings/definitions` dùng endpoint riêng (chưa implement) —
 * ngăn việc gửi 1 PATCH thay thế toàn bộ structure dễ gây mất dữ liệu.
 */
export class UpdateVocabularyDto extends PartialType(
  OmitType(CreateVocabularyDto, ['meanings'] as const),
) {}
