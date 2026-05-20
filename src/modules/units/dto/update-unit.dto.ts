import { OmitType, PartialType } from '@nestjs/swagger';
import { CreateUnitDto } from './create-unit.dto';

/**
 * Update KHÔNG cho đổi `courseId` — muốn chuyển unit sang course khác
 * thì xoá rồi tạo lại để rõ ràng intent.
 */
export class UpdateUnitDto extends PartialType(
  OmitType(CreateUnitDto, ['courseId'] as const),
) {}
