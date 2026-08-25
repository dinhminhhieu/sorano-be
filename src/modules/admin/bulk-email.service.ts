import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { EmailStatus, Prisma } from '@prisma/client';
import { randomUUID } from 'crypto';
import { PrismaService } from '../../prisma/prisma.service';
import { MailService } from '../../mail/mail.service';
import { buildPaginationMeta } from '../../common/dto/pagination-meta.dto';
import {
  EmailTargetType,
  SendBulkEmailDto,
} from './dto/bulk-email/send-bulk-email.dto';

@Injectable()
export class BulkEmailService {
  private readonly logger = new Logger(BulkEmailService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly mail: MailService,
  ) {}

  async sendBulk(dto: SendBulkEmailDto, adminId: string) {
    const recipients = await this.resolveRecipients(dto);
    if (recipients.length === 0) {
      throw new BadRequestException('Không có recipient nào để gửi');
    }

    const batchId = randomUUID();
    let sent = 0;
    let failed = 0;

    for (const r of recipients) {
      try {
        await this.mail.sendCustomEmail(r.email, dto.subject, dto.htmlBody);
        await this.prisma.emailLog.create({
          data: {
            batchId,
            recipientUserId: r.id,
            recipientEmail: r.email,
            subject: dto.subject,
            body: dto.htmlBody,
            status: EmailStatus.SENT,
            sentByAdminId: adminId,
          },
        });
        sent++;
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        this.logger.error(`Gửi email tới ${r.email} thất bại: ${message}`);
        await this.prisma.emailLog.create({
          data: {
            batchId,
            recipientUserId: r.id,
            recipientEmail: r.email,
            subject: dto.subject,
            body: dto.htmlBody,
            status: EmailStatus.FAILED,
            errorMessage: message.slice(0, 1000),
            sentByAdminId: adminId,
          },
        });
        failed++;
      }
    }

    this.logger.log(
      `Batch ${batchId}: gửi ${sent}/${recipients.length} thành công, ${failed} lỗi`,
    );

    return { batchId, total: recipients.length, sent, failed };
  }

  async findEmailLogs(filters: {
    batchId?: string;
    recipientUserId?: string;
    status?: EmailStatus;
    page?: number;
    limit?: number;
  }) {
    const { batchId, recipientUserId, status, page = 1, limit = 50 } = filters;
    const where: Prisma.EmailLogWhereInput = {
      ...(batchId && { batchId }),
      ...(recipientUserId && { recipientUserId }),
      ...(status && { status }),
    };

    const [items, total] = await Promise.all([
      this.prisma.emailLog.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.emailLog.count({ where }),
    ]);
    return { items, meta: buildPaginationMeta(total, page, limit) };
  }

  private async resolveRecipients(
    dto: SendBulkEmailDto,
  ): Promise<{ id: string | null; email: string }[]> {
    // EMAILS: địa chỉ nhập tay, không gắn user → recipientUserId = null
    if (dto.target === EmailTargetType.EMAILS) {
      if (!dto.emails || dto.emails.length === 0) {
        throw new BadRequestException('emails là bắt buộc khi target=EMAILS');
      }
      const unique = [
        ...new Set(dto.emails.map((e) => e.trim().toLowerCase())),
      ];
      return unique.map((email) => ({ id: null, email }));
    }

    // Các target còn lại đều resolve từ bảng User active
    const where: Prisma.UserWhereInput = { isActive: true, isDeleted: false };

    if (dto.target === EmailTargetType.USER_IDS) {
      if (!dto.userIds || dto.userIds.length === 0) {
        throw new BadRequestException(
          'userIds là bắt buộc khi target=USER_IDS',
        );
      }
      where.id = { in: dto.userIds };
    } else if (dto.target === EmailTargetType.ROLE) {
      if (!dto.role) {
        throw new BadRequestException('role là bắt buộc khi target=ROLE');
      }
      where.role = dto.role;
    } else if (dto.target === EmailTargetType.LEVEL) {
      if (!dto.levelId) {
        throw new BadRequestException('levelId là bắt buộc khi target=LEVEL');
      }
      where.levelId = dto.levelId;
    }
    // ALL_USERS: giữ nguyên where (mọi user active)

    return this.prisma.user.findMany({
      where,
      select: { id: true, email: true },
    });
  }
}
