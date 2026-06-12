import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { buildPaginationMeta } from '../../common/dto/pagination-meta.dto';
import { CreateTopicDto } from './dto/create-topic.dto';
import { UpdateTopicDto } from './dto/update-topic.dto';

@Injectable()
export class TopicsService {
  constructor(private readonly prisma: PrismaService) {}

  // CLIENT: chỉ topic đang bật và chưa xoá
  async findPublished() {
    return this.prisma.topic.findMany({
      where: { status: true, isDeleted: false },
      orderBy: [{ order: 'asc' }, { name: 'asc' }],
    });
  }

  async findBySlug(slug: string) {
    const topic = await this.prisma.topic.findUnique({ where: { slug } });
    if (!topic || topic.isDeleted) {
      throw new NotFoundException('Topic không tồn tại');
    }
    return topic;
  }

  // ADMIN: toàn bộ topic
  async findAll(page = 1, limit = 20, search?: string, status?: boolean) {
    const where: Prisma.TopicWhereInput = {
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
      this.prisma.topic.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: [{ order: 'asc' }, { createdAt: 'desc' }],
      }),
      this.prisma.topic.count({ where }),
    ]);
    return { items, meta: buildPaginationMeta(total, page, limit) };
  }

  async findById(id: string) {
    const topic = await this.prisma.topic.findUnique({ where: { id } });
    if (!topic || topic.isDeleted) {
      throw new NotFoundException('Topic không tồn tại');
    }
    return topic;
  }

  async create(dto: CreateTopicDto, createdBy?: string) {
    try {
      return await this.prisma.topic.create({
        data: { ...dto, createdBy },
      });
    } catch (err) {
      this.handleUniqueViolation(err);
      throw err;
    }
  }

  async update(id: string, dto: UpdateTopicDto) {
    await this.findById(id);
    try {
      const topic = await this.prisma.topic.update({
        where: { id },
        data: dto,
      });
      return { data: topic, message: 'Cập nhật topic thành công' };
    } catch (err) {
      this.handleUniqueViolation(err);
      throw err;
    }
  }

  // Soft delete
  async remove(id: string) {
    await this.findById(id);
    const topic = await this.prisma.topic.update({
      where: { id },
      data: { isDeleted: true, deletedAt: new Date(), status: false },
    });
    return { data: topic, message: 'Xoá topic thành công' };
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
