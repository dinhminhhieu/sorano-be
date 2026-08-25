// QUAN TRỌNG: PartialType từ @nestjs/swagger (KHÔNG phải @nestjs/mapped-types)
// để copy metadata @ApiProperty — nếu không Swagger sẽ không hiển thị schema PATCH.
import { PartialType } from '@nestjs/swagger';
import { CreateEmailTemplateDto } from './create-email-template.dto';

export class UpdateEmailTemplateDto extends PartialType(
  CreateEmailTemplateDto,
) {}
