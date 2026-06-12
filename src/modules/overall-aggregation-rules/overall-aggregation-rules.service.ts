import { Injectable, NotFoundException } from '@nestjs/common';
import { OverallAggregationMethod, Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { buildPaginationMeta } from '../../common/dto/pagination-meta.dto';
import { CreateOverallAggregationRuleDto } from './dto/create-overall-aggregation-rule.dto';
import { UpdateOverallAggregationRuleDto } from './dto/update-overall-aggregation-rule.dto';

@Injectable()
export class OverallAggregationRulesService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(page = 1, limit = 20, method?: OverallAggregationMethod) {
    const where: Prisma.OverallAggregationRuleWhereInput = {
      isDeleted: false,
      ...(method ? { method } : {}),
    };
    const [items, total] = await Promise.all([
      this.prisma.overallAggregationRule.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.overallAggregationRule.count({ where }),
    ]);
    return { items, meta: buildPaginationMeta(total, page, limit) };
  }

  async findById(id: string) {
    const rule = await this.prisma.overallAggregationRule.findUnique({
      where: { id },
    });
    if (!rule || rule.isDeleted) {
      throw new NotFoundException('Aggregation rule không tồn tại');
    }
    return rule;
  }

  async create(dto: CreateOverallAggregationRuleDto, createdBy?: string) {
    return this.prisma.overallAggregationRule.create({
      data: {
        ...dto,
        config: dto.config as Prisma.InputJsonValue | undefined,
        createdBy,
      },
    });
  }

  async update(id: string, dto: UpdateOverallAggregationRuleDto) {
    await this.findById(id);
    return this.prisma.overallAggregationRule.update({
      where: { id },
      data: {
        ...dto,
        config: dto.config as Prisma.InputJsonValue | undefined,
      },
    });
  }

  async remove(id: string) {
    await this.findById(id);
    return this.prisma.overallAggregationRule.update({
      where: { id },
      data: { isDeleted: true, deletedAt: new Date(), status: false },
    });
  }
}
