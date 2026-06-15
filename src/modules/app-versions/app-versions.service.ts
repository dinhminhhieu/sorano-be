import {
  BadRequestException,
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

const SEMVER = /^\d+\.\d+\.\d+$/;

/** So sánh 2 chuỗi semver "x.y.z": trả -1 nếu a<b, 0 nếu bằng, 1 nếu a>b. */
function compareSemver(a: string, b: string): number {
  const pa = a.split('.').map(Number);
  const pb = b.split('.').map(Number);
  for (let i = 0; i < 3; i++) {
    if (pa[i] !== pb[i]) return pa[i] < pb[i] ? -1 : 1;
  }
  return 0;
}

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

  /**
   * [CLIENT] Mobile gọi khi khởi động để biết có bản mới / có buộc update không.
   * Tính sẵn `hasUpdate` & `mustUpdate` dựa trên bản active mới nhất của platform.
   */
  async checkVersion(platform: DevicePlatform, currentVersion?: string) {
    if (currentVersion && !SEMVER.test(currentVersion)) {
      throw new BadRequestException('currentVersion phải dạng semver "x.y.z"');
    }

    const latest = await this.cache.getOrSet(
      `${CACHE_NS}:client:latest:${platform}`,
      CACHE_TTL,
      () =>
        this.prisma.appVersion.findFirst({
          where: { platform, isActive: true },
          orderBy: [{ buildNumber: 'desc' }, { releasedAt: 'desc' }],
        }),
    );

    if (!latest) {
      return {
        platform,
        currentVersion: currentVersion ?? null,
        latestVersion: null,
        latestBuildNumber: null,
        minVersion: null,
        releaseNotes: null,
        hasUpdate: false,
        mustUpdate: false,
      };
    }

    const hasUpdate = currentVersion
      ? compareSemver(currentVersion, latest.version) < 0
      : false;

    const belowMin =
      !!currentVersion &&
      !!latest.minVersion &&
      compareSemver(currentVersion, latest.minVersion) < 0;

    const mustUpdate = (hasUpdate && latest.forceUpdate) || belowMin;

    return {
      platform,
      currentVersion: currentVersion ?? null,
      latestVersion: latest.version,
      latestBuildNumber: latest.buildNumber,
      minVersion: latest.minVersion,
      releaseNotes: latest.releaseNotes,
      hasUpdate,
      mustUpdate,
    };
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
