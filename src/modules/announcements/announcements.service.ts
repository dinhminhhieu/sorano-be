import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { CacheService } from '../../redis/cache.service';
import { buildPaginationMeta } from '../../common/dto/pagination-meta.dto';
import { CreateAnnouncementDto } from './dto/create-announcement.dto';
import { UpdateAnnouncementDto } from './dto/update-announcement.dto';

const CACHE_NS = 'cache:announcements';
const CACHE_TTL = 3600;

@Injectable()
export class AnnouncementsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cache: CacheService,
  ) {}

  async findAll(
    page = 1,
    limit = 20,
    search?: string,
    type?: string,
    audience?: string,
    isActive?: boolean,
  ) {
    const key = `${CACHE_NS}:list:${page}:${limit}:${search ?? ''}:${type ?? ''}:${audience ?? ''}:${isActive ?? ''}`;
    return this.cache.getOrSet(key, CACHE_TTL, async () => {
      const where: Prisma.AnnouncementWhereInput = {
        ...(search
          ? {
              OR: [
                { title: { contains: search, mode: 'insensitive' } },
                { content: { contains: search, mode: 'insensitive' } },
              ],
            }
          : {}),
        ...(type ? { type } : {}),
        ...(audience ? { audience } : {}),
        ...(isActive !== undefined ? { isActive } : {}),
      };

      const [items, total] = await Promise.all([
        this.prisma.announcement.findMany({
          where,
          skip: (page - 1) * limit,
          take: limit,
          orderBy: [{ isPinned: 'desc' }, { createdAt: 'desc' }],
        }),
        this.prisma.announcement.count({ where }),
      ]);
      return { items, meta: buildPaginationMeta(total, page, limit) };
    });
  }

  async findById(id: string) {
    return this.cache.getOrSet(
      `${CACHE_NS}:byId:${id}`,
      CACHE_TTL,
      async () => {
        const a = await this.prisma.announcement.findUnique({ where: { id } });
        if (!a) {
          throw new NotFoundException('Announcement không tồn tại');
        }
        return a;
      },
    );
  }

  async create(dto: CreateAnnouncementDto, createdBy?: string) {
    const created = await this.prisma.announcement.create({
      data: {
        ...dto,
        startAt: dto.startAt ? new Date(dto.startAt) : undefined,
        endAt: dto.endAt ? new Date(dto.endAt) : undefined,
        createdBy,
      },
    });
    await this.invalidate();
    return created;
  }

  async update(id: string, dto: UpdateAnnouncementDto) {
    await this.findById(id);
    const updated = await this.prisma.announcement.update({
      where: { id },
      data: {
        ...dto,
        startAt: dto.startAt ? new Date(dto.startAt) : undefined,
        endAt: dto.endAt ? new Date(dto.endAt) : undefined,
      },
    });
    await this.invalidate();
    return updated;
  }

  // Hard delete — announcement không có flag isDeleted trong schema
  async remove(id: string) {
    await this.findById(id);
    const removed = await this.prisma.announcement.delete({ where: { id } });
    await this.invalidate();
    return removed;
  }

  private async invalidate(): Promise<void> {
    await this.cache.delByPattern(`${CACHE_NS}:*`);
  }
}
