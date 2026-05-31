import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { buildPaginationMeta } from '../../common/dto/pagination-meta.dto';
import { CreateUnitDto } from './dto/create-unit.dto';
import { UpdateUnitDto } from './dto/update-unit.dto';

@Injectable()
export class UnitsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(filters: { courseId?: string; page?: number; limit?: number }) {
    const { courseId, page = 1, limit = 50 } = filters;
    const where: Prisma.UnitWhereInput = {
      isDeleted: false,
      ...(courseId && { courseId }),
    };
    const [items, total] = await Promise.all([
      this.prisma.unit.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: [{ courseId: 'asc' }, { order: 'asc' }],
      }),
      this.prisma.unit.count({ where }),
    ]);
    return { items, meta: buildPaginationMeta(total, page, limit) };
  }

  async findById(id: string) {
    const unit = await this.prisma.unit.findUnique({ where: { id } });
    if (!unit || unit.isDeleted) {
      throw new NotFoundException('Unit không tồn tại');
    }
    return unit;
  }

  async create(dto: CreateUnitDto, createdBy?: string) {
    await this.ensureCourseExists(dto.courseId);

    return this.prisma.$transaction(async (tx) => {
      try {
        const unit = await tx.unit.create({
          data: { ...dto, createdBy },
        });
        // Sync counter Course.totalUnits
        await tx.course.update({
          where: { id: dto.courseId },
          data: { totalUnits: { increment: 1 } },
        });
        return unit;
      } catch (err) {
        this.handleUniqueViolation(err);
        throw err;
      }
    });
  }

  async update(id: string, dto: UpdateUnitDto) {
    await this.findById(id);
    try {
      return await this.prisma.unit.update({ where: { id }, data: dto });
    } catch (err) {
      this.handleUniqueViolation(err);
      throw err;
    }
  }

  async remove(id: string) {
    const unit = await this.findById(id);
    return this.prisma.$transaction(async (tx) => {
      const removed = await tx.unit.update({
        where: { id },
        data: { isDeleted: true, deletedAt: new Date(), status: false },
      });
      await tx.course.update({
        where: { id: unit.courseId },
        data: { totalUnits: { decrement: 1 } },
      });
      return removed;
    });
  }

  private async ensureCourseExists(courseId: string) {
    const course = await this.prisma.course.findUnique({
      where: { id: courseId },
      select: { id: true, isDeleted: true },
    });
    if (!course || course.isDeleted) {
      throw new BadRequestException('Course không tồn tại');
    }
  }

  private handleUniqueViolation(err: unknown): void {
    if (
      err instanceof Prisma.PrismaClientKnownRequestError &&
      err.code === 'P2002'
    ) {
      throw new ConflictException(
        'Order đã tồn tại trong course này. Đổi order hoặc xoá unit cũ.',
      );
    }
  }
}
