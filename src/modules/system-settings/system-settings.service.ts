import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { CacheService } from '../../redis/cache.service';
import { buildPaginationMeta } from '../../common/dto/pagination-meta.dto';
import { CreateSystemSettingDto } from './dto/create-system-setting.dto';
import { UpdateSystemSettingDto } from './dto/update-system-setting.dto';

const CACHE_NS = 'cache:system-settings';
const CACHE_TTL = 3600;

@Injectable()
export class SystemSettingsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cache: CacheService,
  ) {}

  async findAll(page = 1, limit = 50, category?: string, search?: string) {
    const key = `${CACHE_NS}:list:${page}:${limit}:${category ?? ''}:${search ?? ''}`;
    return this.cache.getOrSet(key, CACHE_TTL, async () => {
      const where: Prisma.SystemSettingWhereInput = {
        ...(category ? { category } : {}),
        ...(search
          ? {
              OR: [
                { key: { contains: search, mode: 'insensitive' } },
                { description: { contains: search, mode: 'insensitive' } },
              ],
            }
          : {}),
      };

      const [items, total] = await Promise.all([
        this.prisma.systemSetting.findMany({
          where,
          skip: (page - 1) * limit,
          take: limit,
          orderBy: [{ category: 'asc' }, { key: 'asc' }],
        }),
        this.prisma.systemSetting.count({ where }),
      ]);
      return { items, meta: buildPaginationMeta(total, page, limit) };
    });
  }

  async findById(id: string) {
    return this.cache.getOrSet(
      `${CACHE_NS}:byId:${id}`,
      CACHE_TTL,
      async () => {
        const setting = await this.prisma.systemSetting.findUnique({
          where: { id },
        });
        if (!setting) {
          throw new NotFoundException('System setting không tồn tại');
        }
        return setting;
      },
    );
  }

  async findByKey(key: string) {
    return this.cache.getOrSet(
      `${CACHE_NS}:byKey:${key}`,
      CACHE_TTL,
      async () => {
        const setting = await this.prisma.systemSetting.findUnique({
          where: { key },
        });
        if (!setting) {
          throw new NotFoundException(`Setting "${key}" không tồn tại`);
        }
        return setting;
      },
    );
  }

  /**
   * [CLIENT] Các setting công khai (isPublic=true) cho app/web.
   * Trả shape gọn (key/value/description/category), sắp theo category→key.
   */
  async findPublic() {
    return this.cache.getOrSet(
      `${CACHE_NS}:public:all`,
      CACHE_TTL,
      async () => {
        return this.prisma.systemSetting.findMany({
          where: { isPublic: true },
          orderBy: [{ category: 'asc' }, { key: 'asc' }],
          select: {
            key: true,
            value: true,
            dataType: true,
            description: true,
            category: true,
          },
        });
      },
    );
  }

  async create(dto: CreateSystemSettingDto, updatedBy?: string) {
    try {
      const created = await this.prisma.systemSetting.create({
        data: {
          ...dto,
          value: dto.value as Prisma.InputJsonValue,
          updatedBy,
        },
      });
      await this.invalidate();
      return created;
    } catch (err) {
      this.handleUniqueViolation(err);
      throw err;
    }
  }

  async update(id: string, dto: UpdateSystemSettingDto, updatedBy?: string) {
    await this.findById(id);
    const updated = await this.prisma.systemSetting.update({
      where: { id },
      data: {
        ...dto,
        value:
          dto.value !== undefined
            ? (dto.value as Prisma.InputJsonValue)
            : undefined,
        updatedBy,
      },
    });
    await this.invalidate();
    return updated;
  }

  // Hard delete — setting bị xoá hẳn (không cần soft delete vì là config)
  async remove(id: string) {
    await this.findById(id);
    const removed = await this.prisma.systemSetting.delete({ where: { id } });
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
      throw new ConflictException('Key đã tồn tại');
    }
  }
}
