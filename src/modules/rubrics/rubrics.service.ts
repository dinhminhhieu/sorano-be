import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ApplicableSkill, Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { buildPaginationMeta } from '../../common/dto/pagination-meta.dto';
import { CreateRubricDto } from './dto/create-rubric.dto';
import { UpdateRubricDto } from './dto/update-rubric.dto';
import { CreateRubricVersionDto } from './dto/create-rubric-version.dto';
import { UpdateRubricVersionDto } from './dto/update-rubric-version.dto';
import { CreateRubricCriterionDto } from './dto/create-rubric-criterion.dto';
import { UpdateRubricCriterionDto } from './dto/update-rubric-criterion.dto';

@Injectable()
export class RubricsService {
  constructor(private readonly prisma: PrismaService) {}

  // ============================
  // RUBRIC (logical entity)
  // ============================

  async findAllRubrics(
    page = 1,
    limit = 20,
    applicableSkill?: ApplicableSkill,
  ) {
    const where: Prisma.RubricWhereInput = {
      isDeleted: false,
      ...(applicableSkill ? { applicableSkill } : {}),
    };
    const [items, total] = await Promise.all([
      this.prisma.rubric.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: { _count: { select: { versions: true } } },
      }),
      this.prisma.rubric.count({ where }),
    ]);
    return { items, meta: buildPaginationMeta(total, page, limit) };
  }

  async findRubricById(id: string) {
    const rubric = await this.prisma.rubric.findUnique({
      where: { id },
      include: {
        versions: {
          orderBy: { version: 'desc' },
          include: { _count: { select: { criteria: true } } },
        },
      },
    });
    if (!rubric || rubric.isDeleted) {
      throw new NotFoundException('Rubric không tồn tại');
    }
    return rubric;
  }

  async createRubric(dto: CreateRubricDto, createdBy?: string) {
    return this.prisma.rubric.create({ data: { ...dto, createdBy } });
  }

  async updateRubric(id: string, dto: UpdateRubricDto) {
    await this.findRubricById(id);
    return this.prisma.rubric.update({ where: { id }, data: dto });
  }

  async removeRubric(id: string) {
    await this.findRubricById(id);
    return this.prisma.rubric.update({
      where: { id },
      data: { isDeleted: true, deletedAt: new Date(), status: false },
    });
  }

  // ============================
  // RUBRIC VERSION (immutable snapshot)
  // ============================

  async createVersion(rubricId: string, dto: CreateRubricVersionDto) {
    await this.findRubricById(rubricId);
    // Auto-increment version number
    const last = await this.prisma.rubricVersion.findFirst({
      where: { rubricId },
      orderBy: { version: 'desc' },
      select: { version: true },
    });
    const nextVersion = (last?.version ?? 0) + 1;
    try {
      return await this.prisma.rubricVersion.create({
        data: {
          rubricId,
          version: nextVersion,
          aggregationMethod: dto.aggregationMethod,
          isPublished: dto.isPublished ?? false,
          publishedAt: dto.isPublished ? new Date() : null,
          changeLog: dto.changeLog,
        },
      });
    } catch (err) {
      if (
        err instanceof Prisma.PrismaClientKnownRequestError &&
        err.code === 'P2002'
      ) {
        throw new ConflictException(
          `Version ${nextVersion} đã tồn tại cho rubric này`,
        );
      }
      throw err;
    }
  }

  async findVersionById(id: string) {
    const version = await this.prisma.rubricVersion.findUnique({
      where: { id },
      include: {
        criteria: { orderBy: { order: 'asc' } },
      },
    });
    if (!version) {
      throw new NotFoundException('Rubric version không tồn tại');
    }
    return version;
  }

  async updateVersion(id: string, dto: UpdateRubricVersionDto) {
    const existing = await this.findVersionById(id);
    if (existing.isPublished && dto.isPublished !== false) {
      // Đã publish → immutable, chặn mọi update trừ unpublish
      throw new BadRequestException(
        'Version đã publish (immutable). Tạo version mới thay vì sửa.',
      );
    }
    return this.prisma.rubricVersion.update({
      where: { id },
      data: {
        ...dto,
        publishedAt:
          dto.isPublished === true && !existing.publishedAt
            ? new Date()
            : undefined,
      },
    });
  }

  // ============================
  // RUBRIC CRITERION
  // ============================

  async createCriterion(versionId: string, dto: CreateRubricCriterionDto) {
    const version = await this.findVersionById(versionId);
    if (version.isPublished) {
      throw new BadRequestException(
        'Version đã publish — không thể thêm criterion. Tạo version mới.',
      );
    }
    if (
      dto.minScore !== undefined &&
      dto.maxScore !== undefined &&
      dto.minScore >= dto.maxScore
    ) {
      throw new BadRequestException('minScore phải < maxScore');
    }
    try {
      return await this.prisma.rubricCriterion.create({
        data: {
          versionId,
          ...dto,
        },
      });
    } catch (err) {
      if (
        err instanceof Prisma.PrismaClientKnownRequestError &&
        err.code === 'P2002'
      ) {
        throw new ConflictException(
          `Code "${dto.code}" đã tồn tại trong version này`,
        );
      }
      throw err;
    }
  }

  async updateCriterion(id: string, dto: UpdateRubricCriterionDto) {
    const criterion = await this.prisma.rubricCriterion.findUnique({
      where: { id },
      include: { version: true },
    });
    if (!criterion) {
      throw new NotFoundException('Rubric criterion không tồn tại');
    }
    if (criterion.version.isPublished) {
      throw new BadRequestException(
        'Version đã publish — không thể sửa criterion. Tạo version mới.',
      );
    }
    return this.prisma.rubricCriterion.update({ where: { id }, data: dto });
  }

  async removeCriterion(id: string) {
    const criterion = await this.prisma.rubricCriterion.findUnique({
      where: { id },
      include: { version: true },
    });
    if (!criterion) {
      throw new NotFoundException('Rubric criterion không tồn tại');
    }
    if (criterion.version.isPublished) {
      throw new BadRequestException(
        'Version đã publish — không thể xoá criterion.',
      );
    }
    return this.prisma.rubricCriterion.delete({ where: { id } });
  }
}
