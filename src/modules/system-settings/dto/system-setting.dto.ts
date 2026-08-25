import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { SettingDataType } from '@prisma/client';

/**
 * Response shape của SystemSetting. Khớp với Prisma model `SystemSetting`.
 */
export class SystemSettingDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({ example: 'maintenance_mode' })
  key: string;

  @ApiProperty({
    description: 'Giá trị bất kỳ (JSON: boolean / string / number / object)',
    example: false,
  })
  value: unknown;

  @ApiProperty({
    enum: SettingDataType,
    enumName: 'SettingDataType',
    description: 'Kiểu dữ liệu → quyết định widget input bên admin',
    example: SettingDataType.STRING,
  })
  dataType: SettingDataType;

  @ApiPropertyOptional({ nullable: true })
  description: string | null;

  @ApiPropertyOptional({
    nullable: true,
    description: 'payment, notification, ui, ai...',
  })
  category: string | null;

  @ApiProperty({
    example: false,
    description: 'Client có thể đọc setting này không',
  })
  isPublic: boolean;

  @ApiPropertyOptional({ nullable: true })
  updatedBy: string | null;

  @ApiProperty({ format: 'date-time' })
  createdAt: Date;

  @ApiProperty({ format: 'date-time' })
  updatedAt: Date;
}
