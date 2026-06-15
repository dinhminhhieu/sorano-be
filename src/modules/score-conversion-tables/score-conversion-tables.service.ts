import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, SectionResultType } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { buildPaginationMeta } from '../../common/dto/pagination-meta.dto';
import { REF_SELECT } from '../../common/dto/reference.dto';
import { CreateSectionConversionTableDto } from './dto/create-section-conversion-table.dto';
import { UpdateSectionConversionTableDto } from './dto/update-section-conversion-table.dto';
import { CreateSectionConversionRuleDto } from './dto/create-section-conversion-rule.dto';
import { UpdateSectionConversionRuleDto } from './dto/update-section-conversion-rule.dto';

@Injectable()
export class ScoreConversionTablesService {
  constructor(private readonly prisma: PrismaService) {}

  // ============================
  // TABLE
  // ============================

  async findAllTables(
    page = 1,
    limit = 20,
    resultType?: SectionResultType,
    skillId?: string,
  ) {
    const where: Prisma.SectionConversionTableWhereInput = {
      isDeleted: false,
      ...(resultType ? { resultType } : {}),
      ...(skillId ? { skillId } : {}),
    };
    const [items, total] = await Promise.all([
      this.prisma.sectionConversionTable.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          skill: { select: REF_SELECT },
          _count: { select: { rules: true } },
        },
      }),
      this.prisma.sectionConversionTable.count({ where }),
    ]);
    return { items, meta: buildPaginationMeta(total, page, limit) };
  }

  async findTableById(id: string) {
    const table = await this.prisma.sectionConversionTable.findUnique({
      where: { id },
      include: {
        skill: { select: REF_SELECT },
        rules: { orderBy: [{ order: 'asc' }, { rawMin: 'asc' }] },
      },
    });
    if (!table || table.isDeleted) {
      throw new NotFoundException('Conversion table không tồn tại');
    }
    return table;
  }

  async createTable(dto: CreateSectionConversionTableDto, createdBy?: string) {
    return this.prisma.sectionConversionTable.create({
      data: { ...dto, createdBy },
    });
  }

  async updateTable(id: string, dto: UpdateSectionConversionTableDto) {
    await this.findTableById(id);
    return this.prisma.sectionConversionTable.update({
      where: { id },
      data: dto,
    });
  }

  async removeTable(id: string) {
    await this.findTableById(id);
    return this.prisma.sectionConversionTable.update({
      where: { id },
      data: { isDeleted: true, deletedAt: new Date(), status: false },
    });
  }

  // ============================
  // RULE (nested under table)
  // ============================

  async createRule(tableId: string, dto: CreateSectionConversionRuleDto) {
    await this.findTableById(tableId);
    if (dto.rawMin > dto.rawMax) {
      throw new BadRequestException('rawMin phải <= rawMax');
    }
    try {
      return await this.prisma.sectionConversionRule.create({
        data: { tableId, ...dto },
      });
    } catch (err) {
      if (
        err instanceof Prisma.PrismaClientKnownRequestError &&
        err.code === 'P2002'
      ) {
        throw new ConflictException(
          `Đã có rule với (rawMin=${dto.rawMin}, rawMax=${dto.rawMax}) trong bảng này`,
        );
      }
      throw err;
    }
  }

  async updateRule(id: string, dto: UpdateSectionConversionRuleDto) {
    const existing = await this.prisma.sectionConversionRule.findUnique({
      where: { id },
    });
    if (!existing) {
      throw new NotFoundException('Conversion rule không tồn tại');
    }
    const rawMin = dto.rawMin ?? existing.rawMin;
    const rawMax = dto.rawMax ?? existing.rawMax;
    if (rawMin > rawMax) {
      throw new BadRequestException('rawMin phải <= rawMax');
    }
    return this.prisma.sectionConversionRule.update({
      where: { id },
      data: dto,
    });
  }

  async removeRule(id: string) {
    const existing = await this.prisma.sectionConversionRule.findUnique({
      where: { id },
    });
    if (!existing) {
      throw new NotFoundException('Conversion rule không tồn tại');
    }
    return this.prisma.sectionConversionRule.delete({ where: { id } });
  }
}
