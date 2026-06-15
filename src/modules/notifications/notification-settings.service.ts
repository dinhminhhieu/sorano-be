import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { UpdateNotificationSettingDto } from './dto/update-notification-setting.dto';

@Injectable()
export class NotificationSettingsService {
  constructor(private readonly prisma: PrismaService) {}

  /** Lấy cài đặt của user, tạo bản mặc định nếu chưa có. */
  async getMine(userId: string) {
    const existing = await this.prisma.notificationSetting.findUnique({
      where: { userId },
    });
    if (existing) return existing;
    return this.prisma.notificationSetting.create({ data: { userId } });
  }

  /** Cập nhật cài đặt (upsert — tự tạo nếu chưa có). */
  async update(userId: string, dto: UpdateNotificationSettingDto) {
    return this.prisma.notificationSetting.upsert({
      where: { userId },
      create: { userId, ...dto },
      update: { ...dto },
    });
  }
}
