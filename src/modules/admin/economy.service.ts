import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, XPSource } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { buildPaginationMeta } from '../../common/dto/pagination-meta.dto';

/**
 * Economy ledger + admin manual actions.
 *
 * Nguyên tắc quan trọng:
 * - `totalXp` chỉ tăng (leaderboard/level). Admin adjust XP amount < 0 chỉ trừ `spendableXp`.
 * - Mọi mutation phải bọc trong `prisma.$transaction` để giữ atomic.
 * - Mỗi adjust ghi 1 record vào ledger (CoinTransaction / XPTransaction) để audit.
 */
@Injectable()
export class EconomyService {
  constructor(private readonly prisma: PrismaService) {}

  // ============================================================
  // LEDGER (read-only)
  // ============================================================

  async findCoinTransactions(filters: {
    userId?: string;
    reason?: string;
    from?: Date;
    to?: Date;
    page?: number;
    limit?: number;
  }) {
    const { userId, reason, from, to, page = 1, limit = 50 } = filters;
    const where: Prisma.CoinTransactionWhereInput = {
      ...(userId && { userId }),
      ...(reason && { reason }),
      ...((from || to) && {
        createdAt: {
          ...(from && { gte: from }),
          ...(to && { lte: to }),
        },
      }),
    };

    const [items, total] = await Promise.all([
      this.prisma.coinTransaction.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.coinTransaction.count({ where }),
    ]);
    return { items, meta: buildPaginationMeta(total, page, limit) };
  }

  async findXpRedemptions(filters: {
    userId?: string;
    from?: Date;
    to?: Date;
    page?: number;
    limit?: number;
  }) {
    const { userId, from, to, page = 1, limit = 50 } = filters;
    const where: Prisma.XPRedemptionWhereInput = {
      ...(userId && { userId }),
      ...((from || to) && {
        createdAt: {
          ...(from && { gte: from }),
          ...(to && { lte: to }),
        },
      }),
    };

    const [items, total] = await Promise.all([
      this.prisma.xPRedemption.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.xPRedemption.count({ where }),
    ]);
    return { items, meta: buildPaginationMeta(total, page, limit) };
  }

  async findTestUnlocks(filters: {
    userId?: string;
    testId?: string;
    page?: number;
    limit?: number;
  }) {
    const { userId, testId, page = 1, limit = 50 } = filters;
    const where: Prisma.TestUnlockWhereInput = {
      ...(userId && { userId }),
      ...(testId && { testId }),
    };

    const [items, total] = await Promise.all([
      this.prisma.testUnlock.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.testUnlock.count({ where }),
    ]);
    return { items, meta: buildPaginationMeta(total, page, limit) };
  }

  // ============================================================
  // ACTIONS (mutating — atomic)
  // ============================================================

  async adjustCoins(userId: string, amount: number, note?: string) {
    return this.prisma.$transaction(async (tx) => {
      const stats = await tx.userStats.findUnique({ where: { userId } });
      if (!stats) throw new NotFoundException('UserStats không tồn tại');

      const newBalance = stats.coins + amount;
      if (newBalance < 0) {
        throw new BadRequestException(
          `Số coin sẽ âm sau khi trừ (hiện tại ${stats.coins}, trừ ${-amount})`,
        );
      }

      const [updatedStats, txnRow] = await Promise.all([
        tx.userStats.update({
          where: { userId },
          data: { coins: newBalance },
        }),
        tx.coinTransaction.create({
          data: {
            userId,
            amount,
            reason: 'admin_adjust',
            balance: newBalance,
            ...(note && { refId: note.slice(0, 100) }),
          },
        }),
      ]);
      return { stats: updatedStats, transaction: txnRow };
    });
  }

  async adjustXp(userId: string, amount: number, note?: string) {
    return this.prisma.$transaction(async (tx) => {
      const stats = await tx.userStats.findUnique({ where: { userId } });
      if (!stats) throw new NotFoundException('UserStats không tồn tại');

      // totalXp chỉ tăng — không trừ khi amount âm
      const newTotalXp = amount > 0 ? stats.totalXp + amount : stats.totalXp;
      const newSpendableXp = stats.spendableXp + amount;
      if (newSpendableXp < 0) {
        throw new BadRequestException(
          `spendableXp sẽ âm (hiện tại ${stats.spendableXp}, trừ ${-amount})`,
        );
      }

      const [updatedStats, txnRow] = await Promise.all([
        tx.userStats.update({
          where: { userId },
          data: { totalXp: newTotalXp, spendableXp: newSpendableXp },
        }),
        tx.xPTransaction.create({
          data: {
            userId,
            amount,
            source: XPSource.ADMIN_ADJUST,
            reason: note,
          },
        }),
      ]);
      return { stats: updatedStats, transaction: txnRow };
    });
  }

  async grantTestUnlock(userId: string, testId: string) {
    const [user, test] = await Promise.all([
      this.prisma.user.findUnique({
        where: { id: userId },
        select: { id: true },
      }),
      this.prisma.test.findUnique({
        where: { id: testId },
        select: { id: true },
      }),
    ]);
    if (!user) throw new NotFoundException('User không tồn tại');
    if (!test) throw new NotFoundException('Test không tồn tại');

    try {
      return await this.prisma.testUnlock.create({
        data: { userId, testId, coinSpent: 0 },
      });
    } catch (err) {
      if (
        err instanceof Prisma.PrismaClientKnownRequestError &&
        err.code === 'P2002'
      ) {
        throw new ConflictException('User đã mở khoá test này rồi');
      }
      throw err;
    }
  }

  async revokeTestUnlock(id: string) {
    const existing = await this.prisma.testUnlock.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('TestUnlock không tồn tại');
    return this.prisma.testUnlock.delete({ where: { id } });
  }
}
