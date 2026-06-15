import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { RegisterDeviceDto } from './dto/register-device.dto';

@Injectable()
export class DevicesService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Đăng ký / cập nhật push token của user. Upsert theo `token` (unique toàn hệ
   * thống): nếu token đã tồn tại (vd cài lại app, đổi chủ máy) thì gán lại cho
   * user hiện tại và kích hoạt lại.
   */
  async register(userId: string, dto: RegisterDeviceDto) {
    const data = {
      platform: dto.platform,
      deviceId: dto.deviceId,
      deviceName: dto.deviceName,
      appVersion: dto.appVersion,
      osVersion: dto.osVersion,
      isActive: true,
      lastUsedAt: new Date(),
    };
    return this.prisma.deviceToken.upsert({
      where: { token: dto.token },
      create: { userId, token: dto.token, ...data },
      update: { userId, ...data },
    });
  }

  /** Danh sách thiết bị đang active của user. */
  async findMy(userId: string) {
    return this.prisma.deviceToken.findMany({
      where: { userId, isActive: true },
      orderBy: { lastUsedAt: 'desc' },
    });
  }

  /** Xoá 1 thiết bị của chính user (vd khi logout). */
  async remove(userId: string, id: string) {
    const device = await this.prisma.deviceToken.findUnique({ where: { id } });
    if (!device || device.userId !== userId) {
      throw new NotFoundException('Thiết bị không tồn tại');
    }
    await this.prisma.deviceToken.delete({ where: { id } });
    return { success: true };
  }
}
