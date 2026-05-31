import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, TestType } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { buildPaginationMeta } from '../../common/dto/pagination-meta.dto';
import { CreateTestDto } from './dto/create-test.dto';
import { UpdateTestDto } from './dto/update-test.dto';

@Injectable()
export class TestsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(
    page = 1,
    limit = 20,
    search?: string,
    type?: TestType,
    levelId?: string,
    isPublished?: boolean,
  ) {
    const where: Prisma.TestWhereInput = {
      ...(search
        ? {
            OR: [
              { title: { contains: search, mode: 'insensitive' } },
              { slug: { contains: search, mode: 'insensitive' } },
            ],
          }
        : {}),
      ...(type ? { type } : {}),
      ...(levelId ? { levelId } : {}),
      ...(isPublished !== undefined ? { isPublished } : {}),
    };

    const [items, total] = await Promise.all([
      this.prisma.test.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: { _count: { select: { sections: true, attempts: true } } },
      }),
      this.prisma.test.count({ where }),
    ]);
    return { items, meta: buildPaginationMeta(total, page, limit) };
  }

  async findById(id: string) {
    const test = await this.prisma.test.findUnique({
      where: { id },
      include: {
        sections: {
          orderBy: { order: 'asc' },
          include: { _count: { select: { questions: true } } },
        },
      },
    });
    if (!test || test.isDeleted) {
      throw new NotFoundException('Test không tồn tại');
    }
    return test;
  }

  async create(dto: CreateTestDto, createdBy?: string) {
    try {
      return await this.prisma.test.create({
        data: {
          ...dto,
          scoringConfig: dto.scoringConfig as Prisma.InputJsonValue | undefined,
          publishedAt: dto.isPublished ? new Date() : null,
          createdBy,
        },
      });
    } catch (err) {
      this.handleUniqueViolation(err);
      throw err;
    }
  }

  async update(id: string, dto: UpdateTestDto) {
    const existing = await this.findById(id);
    try {
      return await this.prisma.test.update({
        where: { id },
        data: {
          ...dto,
          scoringConfig: dto.scoringConfig as Prisma.InputJsonValue | undefined,
          // Set publishedAt khi chuyển isPublished từ false → true lần đầu
          publishedAt:
            dto.isPublished === true && !existing.publishedAt
              ? new Date()
              : undefined,
        },
      });
    } catch (err) {
      this.handleUniqueViolation(err);
      throw err;
    }
  }

  // Soft delete
  async remove(id: string) {
    await this.findById(id);
    return this.prisma.test.update({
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
