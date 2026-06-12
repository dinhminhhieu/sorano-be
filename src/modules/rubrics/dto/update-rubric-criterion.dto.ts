import { PartialType, OmitType } from '@nestjs/swagger';
import { CreateRubricCriterionDto } from './create-rubric-criterion.dto';

// Không cho đổi `code` sau khi tạo — version đã immutable nên criterion identity ổn định
export class UpdateRubricCriterionDto extends PartialType(
  OmitType(CreateRubricCriterionDto, ['code'] as const),
) {}
