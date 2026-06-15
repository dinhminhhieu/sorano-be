import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

/** Response shape của NotificationSetting. Khớp Prisma model. */
export class NotificationSettingDto {
  @ApiProperty({ example: true })
  pushEnabled: boolean;

  @ApiProperty({ example: true })
  emailEnabled: boolean;

  @ApiProperty({ example: true })
  reminderEnabled: boolean;

  @ApiPropertyOptional({ nullable: true, example: '20:00' })
  reminderTime: string | null;

  @ApiProperty({ example: true })
  streakAlert: boolean;

  @ApiProperty({ example: true })
  achievementAlert: boolean;

  @ApiProperty({ example: true })
  promotionAlert: boolean;

  @ApiProperty({ example: true })
  commentAlert: boolean;

  @ApiProperty({ example: true })
  systemAlert: boolean;

  @ApiPropertyOptional({ nullable: true, example: '22:00' })
  quietHoursStart: string | null;

  @ApiPropertyOptional({ nullable: true, example: '07:00' })
  quietHoursEnd: string | null;

  @ApiProperty({ format: 'date-time' })
  updatedAt: Date;

  @ApiProperty({ format: 'date-time' })
  createdAt: Date;
}
