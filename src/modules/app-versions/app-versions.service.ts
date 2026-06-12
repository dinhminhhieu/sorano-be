import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { DevicePlatform, Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { CacheService } from '../../redis/cache.service';
import { buildPaginationMeta } from '../../common/dto/pagination-meta.dto';
import { CreateAppVersionDto } from './dto/create-app-version.dto';
import { UpdateAppVersionDto } from './dto/update-app-version.dto';

const CACHE_NS = 'cache:app-versions';
const CACHE_TTL = 3600;

@Injectable()
export class AppVersionsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cache: CacheService,
  ) {}

  async findAll(
    page = 1,
    limit = 20,
    platform?: DevicePlatform,
    isActive?: boolean,
  ) {
    const key = `${CACHE_NS}:list:${page}:${limit}:${platform ?? ''}:${isActive ?? ''}`;
    return this.cache.getOrSet(key, CACHE_TTL, async () => {
      const where: Prisma.AppVersionWhereInput = {
        ...(platform ? { platform } : {}),
        ...(isActive !== undefined ? { isActive } : {}),
      };

      const [items, total] = await Promise.all([
        this.prisma.appVersion.findMany({
          where,
          skip: (page - 1) * limit,
          take: limit,
          orderBy: [{ platform: 'asc' }, { releasedAt: 'desc' }],
        }),
        this.prisma.appVersion.count({ where }),
      ]);
      return { items, meta: buildPaginationMeta(total, page, limit) };
    });
  }

  async findById(id: string) {
    return this.cache.getOrSet(
      `${CACHE_NS}:byId:${id}`,
      CACHE_TTL,
      async () => {
        const v = await this.prisma.appVersion.findUnique({ where: { id } });
        if (!v) {
          throw new NotFoundException('App version không tồn tại');
        }
        return v;
      },
    );
  }

  async create(dto: CreateAppVersionDto) {
    try {
      const created = await this.prisma.appVersion.create({
        data: {
          ...dto,
          releasedAt: dto.releasedAt ? new Date(dto.releasedAt) : undefined,
        },
      });
      await this.invalidate();
      return created;
    } catch (err) {
      this.handleUniqueViolation(err);
      throw err;
    }
  }

  async update(id: string, dto: UpdateAppVersionDto) {
    await this.findById(id);
    const updated = await this.prisma.appVersion.update({
      where: { id },
      data: {
        ...dto,
        releasedAt: dto.releasedAt ? new Date(dto.releasedAt) : undefined,
      },
    });
    await this.invalidate();
    return updated;
  }

  // Hard delete
  async remove(id: string) {
    await this.findById(id);
    const removed = await this.prisma.appVersion.delete({ where: { id } });
    await this.invalidate();
    return removed;
  }

  private async invalidate(): Promise<void> {
    await this.cache.delByPattern(`${CACHE_NS}:*`);
  }

  private handleUniqueViolation(err: unknown): never | void {
    if (
      err instanceof Prisma.PrismaClientKnownRequestError &&
      err.code === 'P2002'
    ) {
      throw new ConflictException('Cặp (platform, version) đã tồn tại');
    }
  }
}
