import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { buildPaginationMeta } from '../../common/dto/pagination-meta.dto';
import { CreateSkillDto } from './dto/create-skill.dto';
import { UpdateSkillDto } from './dto/update-skill.dto';

@Injectable()
export class SkillsService {
  constructor(private readonly prisma: PrismaService) {}

  // CLIENT: chỉ skill đang bật và chưa xoá
  async findPublished() {
    return this.prisma.skill.findMany({
      where: { status: true, isDeleted: false },
      orderBy: [{ order: 'asc' }, { name: 'asc' }],
    });
  }

  async findBySlug(slug: string) {
    const skill = await this.prisma.skill.findUnique({ where: { slug } });
    if (!skill || skill.isDeleted) {
      throw new NotFoundException('Kỹ năng không tồn tại');
    }
    return skill;
  }

  // ADMIN: toàn bộ skill
  async findAll(page = 1, limit = 20, search?: string, status?: boolean) {
    const where: Prisma.SkillWhereInput = {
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
      this.prisma.skill.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: [{ order: 'asc' }, { createdAt: 'desc' }],
      }),
      this.prisma.skill.count({ where }),
    ]);
    return { items, meta: buildPaginationMeta(total, page, limit) };
  }

  async findById(id: string) {
    const skill = await this.prisma.skill.findUnique({ where: { id } });
    if (!skill || skill.isDeleted) {
      throw new NotFoundException('Kỹ năng không tồn tại');
    }
    return skill;
  }

  async create(dto: CreateSkillDto, createdBy?: string) {
    try {
      return await this.prisma.skill.create({
        data: { ...dto, createdBy },
      });
    } catch (err) {
      this.handleUniqueViolation(err);
      throw err;
    }
  }

  async update(id: string, dto: UpdateSkillDto) {
    await this.findById(id);
    try {
      const skill = await this.prisma.skill.update({
        where: { id },
        data: dto,
      });
      return { data: skill, message: 'Cập nhật kỹ năng thành công' };
    } catch (err) {
      this.handleUniqueViolation(err);
      throw err;
    }
  }

  // Soft delete
  async remove(id: string) {
    await this.findById(id);
    const skill = await this.prisma.skill.update({
      where: { id },
      data: { isDeleted: true, deletedAt: new Date(), status: false },
    });
    return { data: skill, message: 'Xoá kỹ năng thành công' };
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
