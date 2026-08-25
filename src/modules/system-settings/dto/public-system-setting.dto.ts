import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { SettingDataType } from '@prisma/client';

/**
 * Shape rút gọn cho client: chỉ những field cần để app đọc config.
 * KHÔNG expose id/updatedBy/timestamps như bản admin.
 */
export class PublicSystemSettingDto {
  @ApiProperty({ example: 'app_name' })
  key: string;

  @ApiProperty({
    description: 'Giá trị (bất kỳ JSON type)',
    example: 'Sorano',
  })
  value: unknown;

  @ApiProperty({
    enum: SettingDataType,
    enumName: 'SettingDataType',
    example: SettingDataType.STRING,
  })
  dataType: SettingDataType;

  @ApiPropertyOptional({ nullable: true })
  description: string | null;

  @ApiPropertyOptional({ nullable: true, example: 'ui' })
  category: string | null;
}
