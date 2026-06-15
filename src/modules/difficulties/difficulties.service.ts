import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { buildPaginationMeta } from '../../common/dto/pagination-meta.dto';
import { CreateDifficultyDto } from './dto/create-difficulty.dto';
import { UpdateDifficultyDto } from './dto/update-difficulty.dto';

@Injectable()
export class DifficultiesService {
  constructor(private readonly prisma: PrismaService) {}

  async findPublished() {
    return this.prisma.difficulty.findMany({
      where: { status: true, isDeleted: false },
      orderBy: [{ value: 'asc' }],
    });
  }

  async findBySlug(slug: string) {
    const item = await this.prisma.difficulty.findUnique({ where: { slug } });
    if (!item || item.isDeleted) {
      throw new NotFoundException('Độ khó không tồn tại');
    }
    return item;
  }

  async findAll(page = 1, limit = 20, search?: string, status?: boolean) {
    const where: Prisma.DifficultyWhereInput = {
      isDeleted: false,
      ...(search && {
        OR: [
          { name: { contains: search, mode: 'insensitive' } },
          { slug: { contains: search, mode: 'insensitive' } },
        ],
      }),
      ...(status !== undefined && { status }),
    };

    const [items, total] = await Promise.all([
      this.prisma.difficulty.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: [{ value: 'asc' }],
      }),
      this.prisma.difficulty.count({ where }),
    ]);
    return { items, meta: buildPaginationMeta(total, page, limit) };
  }

  async findById(id: string) {
    const item = await this.prisma.difficulty.findUnique({ where: { id } });
    if (!item || item.isDeleted) {
      throw new NotFoundException('Độ khó không tồn tại');
    }
    return item;
  }

  async create(dto: CreateDifficultyDto, createdBy?: string) {
    try {
      return await this.prisma.difficulty.create({
        data: { ...dto, createdBy },
      });
    } catch (err) {
      this.handleUniqueViolation(err);
      throw err;
    }
  }

  async update(id: string, dto: UpdateDifficultyDto) {
    await this.findById(id);
    try {
      const item = await this.prisma.difficulty.update({
        where: { id },
        data: dto,
      });
      return { data: item, message: 'Cập nhật độ khó thành công' };
    } catch (err) {
      this.handleUniqueViolation(err);
      throw err;
    }
  }

  async remove(id: string) {
    await this.findById(id);
    const item = await this.prisma.difficulty.update({
      where: { id },
      data: { isDeleted: true, deletedAt: new Date(), status: false },
    });
    return { data: item, message: 'Xoá độ khó thành công' };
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
