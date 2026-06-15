import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { CacheService } from '../../redis/cache.service';
import { buildPaginationMeta } from '../../common/dto/pagination-meta.dto';
import { CreateOnboardingSlideDto } from './dto/create-onboarding-slide.dto';
import { UpdateOnboardingSlideDto } from './dto/update-onboarding-slide.dto';

const CACHE_NS = 'cache:onboarding';
const CACHE_TTL = 3600;
// Danh sách client thay đổi khi admin bật/tắt slide → cache ngắn để app cập
// nhật trễ tối đa ~5 phút.
const CLIENT_CACHE_TTL = 300;

@Injectable()
export class OnboardingService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cache: CacheService,
  ) {}

  async findAll(page = 1, limit = 20, search?: string, isActive?: boolean) {
    const key = `${CACHE_NS}:list:${page}:${limit}:${search ?? ''}:${isActive ?? ''}`;
    return this.cache.getOrSet(key, CACHE_TTL, async () => {
      const where: Prisma.OnboardingSlideWhereInput = {
        isDeleted: false,
        ...(search ? { title: { contains: search, mode: 'insensitive' } } : {}),
        ...(isActive !== undefined ? { isActive } : {}),
      };

      const [items, total] = await Promise.all([
        this.prisma.onboardingSlide.findMany({
          where,
          skip: (page - 1) * limit,
          take: limit,
          orderBy: [{ order: 'asc' }, { createdAt: 'desc' }],
        }),
        this.prisma.onboardingSlide.count({ where }),
      ]);
      return { items, meta: buildPaginationMeta(total, page, limit) };
    });
  }

  async findById(id: string) {
    return this.cache.getOrSet(
      `${CACHE_NS}:byId:${id}`,
      CACHE_TTL,
      async () => {
        const slide = await this.prisma.onboardingSlide.findUnique({
          where: { id },
        });
        if (!slide || slide.isDeleted) {
          throw new NotFoundException('Onboarding slide không tồn tại');
        }
        return slide;
      },
    );
  }

  async create(dto: CreateOnboardingSlideDto, createdBy?: string) {
    const created = await this.prisma.onboardingSlide.create({
      data: { ...dto, createdBy },
    });
    await this.invalidate();
    return created;
  }

  async update(id: string, dto: UpdateOnboardingSlideDto) {
    await this.findById(id);
    const updated = await this.prisma.onboardingSlide.update({
      where: { id },
      data: { ...dto },
    });
    await this.invalidate();
    return updated;
  }

  // Soft delete
  async remove(id: string) {
    await this.findById(id);
    const removed = await this.prisma.onboardingSlide.update({
      where: { id },
      data: { isDeleted: true, deletedAt: new Date(), isActive: false },
    });
    await this.invalidate();
    return removed;
  }

  /**
   * [CLIENT] Các slide onboarding đang hiển thị: active, chưa xoá.
   * Sắp theo `order` tăng dần.
   */
  async findActive() {
    return this.cache.getOrSet(
      `${CACHE_NS}:client:active`,
      CLIENT_CACHE_TTL,
      async () => {
        return this.prisma.onboardingSlide.findMany({
          where: { isDeleted: false, isActive: true },
          orderBy: [{ order: 'asc' }, { createdAt: 'desc' }],
        });
      },
    );
  }

  private async invalidate(): Promise<void> {
    await this.cache.delByPattern(`${CACHE_NS}:*`);
  }
}
