import { IsBoolean, IsOptional, IsString, Matches } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

const HHMM = /^([01]\d|2[0-3]):[0-5]\d$/;

export class UpdateNotificationSettingDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  pushEnabled?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  emailEnabled?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  reminderEnabled?: boolean;

  @ApiPropertyOptional({ example: '20:00', description: 'Định dạng HH:MM' })
  @IsOptional()
  @IsString()
  @Matches(HHMM, { message: 'reminderTime phải dạng "HH:MM"' })
  reminderTime?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  streakAlert?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  achievementAlert?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  promotionAlert?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  commentAlert?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  systemAlert?: boolean;

  @ApiPropertyOptional({ example: '22:00', description: 'Định dạng HH:MM' })
  @IsOptional()
  @IsString()
  @Matches(HHMM, { message: 'quietHoursStart phải dạng "HH:MM"' })
  quietHoursStart?: string;

  @ApiPropertyOptional({ example: '07:00', description: 'Định dạng HH:MM' })
  @IsOptional()
  @IsString()
  @Matches(HHMM, { message: 'quietHoursEnd phải dạng "HH:MM"' })
  quietHoursEnd?: string;
}
