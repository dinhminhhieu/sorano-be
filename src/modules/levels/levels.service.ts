import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { buildPaginationMeta } from '../../common/dto/pagination-meta.dto';
import { CreateLevelDto } from './dto/create-level.dto';
import { UpdateLevelDto } from './dto/update-level.dto';

@Injectable()
export class LevelsService {
  constructor(private readonly prisma: PrismaService) {}

  // CLIENT: chỉ lấy level đang bật và chưa xoá, sort theo order
  async findPublished() {
    return this.prisma.level.findMany({
      where: { status: true, isDeleted: false },
      orderBy: { order: 'asc' },
    });
  }

  // ADMIN: lấy toàn bộ level chưa xoá mềm
  async findAll(page = 1, limit = 20) {
    const where: Prisma.LevelWhereInput = { isDeleted: false };
    const [items, total] = await Promise.all([
      this.prisma.level.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { order: 'asc' },
      }),
      this.prisma.level.count({ where }),
    ]);
    return { items, meta: buildPaginationMeta(total, page, limit) };
  }

  async findById(id: string) {
    const level = await this.prisma.level.findUnique({ where: { id } });
    if (!level || level.isDeleted) {
      throw new NotFoundException('Level không tồn tại');
    }
    return level;
  }

  async create(dto: CreateLevelDto, createdBy?: string) {
    try {
      return await this.prisma.level.create({
        data: { ...dto, createdBy },
      });
    } catch (err) {
      this.handleUniqueViolation(err);
      throw err;
    }
  }

  async update(id: string, dto: UpdateLevelDto) {
    await this.findById(id);
    try {
      return await this.prisma.level.update({
        where: { id },
        data: dto,
      });
    } catch (err) {
      this.handleUniqueViolation(err);
      throw err;
    }
  }

  // Soft delete
  async remove(id: string) {
    await this.findById(id);
    return this.prisma.level.update({
      where: { id },
      data: { isDeleted: true, deletedAt: new Date(), status: false },
    });
  }

  private handleUniqueViolation(err: unknown): never | void {
    if (
      err instanceof Prisma.PrismaClientKnownRequestError &&
      err.code === 'P2002'
    ) {
      const target = (err.meta?.target as string[] | undefined)?.join(', ');
      throw new ConflictException(
        `Giá trị trùng lặp cho trường: ${target ?? 'unknown'}`,
      );
    }
  }
}
