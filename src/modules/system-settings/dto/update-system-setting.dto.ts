import { OmitType, PartialType } from '@nestjs/swagger';
import { CreateSystemSettingDto } from './create-system-setting.dto';

/**
 * Update KHÔNG cho phép đổi `key` (key là identifier ổn định).
 */
export class UpdateSystemSettingDto extends PartialType(
  OmitType(CreateSystemSettingDto, ['key'] as const),
) {}
