import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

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

  @ApiPropertyOptional({ nullable: true })
  description: string | null;

  @ApiPropertyOptional({ nullable: true, example: 'ui' })
  category: string | null;
}
