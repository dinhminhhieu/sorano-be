import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { buildPaginationMeta } from '../../common/dto/pagination-meta.dto';
import { CreateReadingPassageDto } from './dto/create-reading-passage.dto';
import { UpdateReadingPassageDto } from './dto/update-reading-passage.dto';

@Injectable()
export class ReadingPassagesService {
  constructor(private readonly prisma: PrismaService) {}

  // CLIENT: chỉ passage đang bật và chưa xoá
  async findPublished(levelId?: string, topicId?: string) {
    return this.prisma.readingPassage.findMany({
      where: {
        status: true,
        isDeleted: false,
        ...(levelId ? { levelId } : {}),
        ...(topicId ? { topicId } : {}),
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  // ADMIN: toàn bộ passage chưa xoá mềm
  async findAll(
    page = 1,
    limit = 20,
    search?: string,
    levelId?: string,
    topicId?: string,
  ) {
    const where: Prisma.ReadingPassageWhereInput = {
      isDeleted: false,
      ...(search
        ? {
            OR: [
              { title: { contains: search, mode: 'insensitive' } },
              { source: { contains: search, mode: 'insensitive' } },
            ],
          }
        : {}),
      ...(levelId ? { levelId } : {}),
      ...(topicId ? { topicId } : {}),
    };

    const [items, total] = await Promise.all([
      this.prisma.readingPassage.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.readingPassage.count({ where }),
    ]);
    return { items, meta: buildPaginationMeta(total, page, limit) };
  }

  async findById(id: string) {
    const passage = await this.prisma.readingPassage.findUnique({
      where: { id },
    });
    if (!passage || passage.isDeleted) {
      throw new NotFoundException('Reading passage không tồn tại');
    }
    return passage;
  }

  async create(dto: CreateReadingPassageDto, createdBy?: string) {
    return this.prisma.readingPassage.create({
      data: { ...dto, createdBy },
    });
  }

  async update(id: string, dto: UpdateReadingPassageDto) {
    await this.findById(id);
    return this.prisma.readingPassage.update({
      where: { id },
      data: dto,
    });
  }

  // Soft delete
  async remove(id: string) {
    await this.findById(id);
    return this.prisma.readingPassage.update({
      where: { id },
      data: { isDeleted: true, deletedAt: new Date(), status: false },
    });
  }
}
