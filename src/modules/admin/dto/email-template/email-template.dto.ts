import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class EmailTemplateDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({ example: 'Welcome' })
  name: string;

  @ApiProperty({ example: 'Chào mừng bạn đến với Sorano 🎉' })
  subject: string;

  @ApiProperty({ description: 'HTML body của mẫu' })
  body: string;

  @ApiPropertyOptional({ nullable: true })
  description: string | null;

  @ApiProperty({ example: true })
  isActive: boolean;

  @ApiPropertyOptional({ format: 'uuid', nullable: true })
  createdBy: string | null;

  @ApiProperty({ format: 'date-time' })
  createdAt: Date;

  @ApiProperty({ format: 'date-time' })
  updatedAt: Date;
}
