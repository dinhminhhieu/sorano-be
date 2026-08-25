import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, TestType } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { buildPaginationMeta } from '../../common/dto/pagination-meta.dto';
import { REF_SELECT } from '../../common/dto/reference.dto';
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
      isDeleted: false,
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
          include: {
            skill: { select: REF_SELECT },
            _count: { select: { questions: true } },
          },
        },
      },
    });
    if (!test || test.isDeleted) {
      throw new NotFoundException('Test không tồn tại');
    }
    return test;
  }

  // CLIENT: chỉ test đang published + active.
  async findForClient(
    page = 1,
    limit = 20,
    search?: string,
    type?: TestType,
    levelId?: string,
  ) {
    const where: Prisma.TestWhereInput = {
      isDeleted: false,
      status: true,
      isPublished: true,
      ...(search ? { title: { contains: search, mode: 'insensitive' } } : {}),
      ...(type ? { type } : {}),
      ...(levelId ? { levelId } : {}),
    };
    const [items, total] = await Promise.all([
      this.prisma.test.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          level: { select: { id: true, cefrLevel: true, name: true } },
          _count: { select: { sections: true } },
        },
      }),
      this.prisma.test.count({ where }),
    ]);
    return { items, meta: buildPaginationMeta(total, page, limit) };
  }

  // CLIENT: chi tiết test (chỉ khi published) — kèm sections tóm tắt, KHÔNG câu hỏi.
  async findByIdForClient(id: string) {
    const test = await this.prisma.test.findFirst({
      where: { id, isDeleted: false, status: true, isPublished: true },
      include: {
        level: { select: { id: true, cefrLevel: true, name: true } },
        sections: {
          orderBy: { order: 'asc' },
          include: {
            skill: { select: REF_SELECT },
            _count: { select: { questions: true } },
          },
        },
      },
    });
    if (!test) {
      throw new NotFoundException('Test không tồn tại');
    }
    return test;
  }

  async create(dto: CreateTestDto, createdBy?: string) {
    try {
      return await this.prisma.test.create({
        data: {
          ...dto,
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
