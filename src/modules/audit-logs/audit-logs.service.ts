import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { buildPaginationMeta } from '../../common/dto/pagination-meta.dto';
import { Prisma } from '@prisma/client';

@Injectable()
export class AuditLogsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: {
    userId: string;
    action: string;
    method: string;
    endpoint: string;
    statusCode?: number;
    ipAddress?: string;
    userAgent?: string;
    metadata?: Record<string, unknown>;
  }): Promise<void> {
    try {
      await this.prisma.auditLog.create({
        data: {
          userId: data.userId,
          action: data.action,
          method: data.method,
          endpoint: data.endpoint,
          statusCode: data.statusCode,
          ipAddress: data.ipAddress,
          userAgent: data.userAgent,
          metadata: (data.metadata ?? {}) as unknown as Prisma.InputJsonValue,
        },
      });
    } catch (err) {
      console.error('AuditLog write failed', err);
    }
  }
  async findAll(filters: {
    userId?: string;
    action?: string;
    from?: Date;
    to?: Date;
    page?: number;
    limit?: number;
  }) {
    const { userId, action, from, to, page = 1, limit = 50 } = filters;

    const where: Prisma.AuditLogWhereInput = {
      ...(userId && { userId }),
      ...(action && { action }),
      ...((from || to) && {
        createdAt: {
          ...(from && { gte: from }),
          ...(to && { lte: to }),
        },
      }),
    };

    const [logs, total] = await Promise.all([
      this.prisma.auditLog.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: { user: { select: { email: true, displayName: true } } },
      }),
      this.prisma.auditLog.count({ where }),
    ]);

    return { items: logs, meta: buildPaginationMeta(total, page, limit) };
  }
}
