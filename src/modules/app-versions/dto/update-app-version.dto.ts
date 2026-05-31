import { OmitType, PartialType } from '@nestjs/swagger';
import { CreateAppVersionDto } from './create-app-version.dto';

/**
 * Không cho phép đổi `platform` và `version` (vì đôi này unique và là identifier).
 */
export class UpdateAppVersionDto extends PartialType(
  OmitType(CreateAppVersionDto, ['platform', 'version'] as const),
) {}
