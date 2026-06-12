import { Injectable, NotFoundException } from '@nestjs/common';
import { AccentType, Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { buildPaginationMeta } from '../../common/dto/pagination-meta.dto';
import { CreateListeningTrackDto } from './dto/create-listening-track.dto';
import { UpdateListeningTrackDto } from './dto/update-listening-track.dto';

@Injectable()
export class ListeningTracksService {
  constructor(private readonly prisma: PrismaService) {}

  // CLIENT: chỉ track đang bật và chưa xoá
  async findPublished(levelId?: string, topicId?: string, accent?: AccentType) {
    return this.prisma.listeningTrack.findMany({
      where: {
        status: true,
        isDeleted: false,
        ...(levelId ? { levelId } : {}),
        ...(topicId ? { topicId } : {}),
        ...(accent ? { accent } : {}),
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  // ADMIN: toàn bộ track chưa xoá mềm
  async findAll(
    page = 1,
    limit = 20,
    search?: string,
    levelId?: string,
    topicId?: string,
    accent?: AccentType,
  ) {
    const where: Prisma.ListeningTrackWhereInput = {
      isDeleted: false,
      ...(search ? { title: { contains: search, mode: 'insensitive' } } : {}),
      ...(levelId ? { levelId } : {}),
      ...(topicId ? { topicId } : {}),
      ...(accent ? { accent } : {}),
    };

    const [items, total] = await Promise.all([
      this.prisma.listeningTrack.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.listeningTrack.count({ where }),
    ]);
    return { items, meta: buildPaginationMeta(total, page, limit) };
  }

  async findById(id: string) {
    const track = await this.prisma.listeningTrack.findUnique({
      where: { id },
    });
    if (!track || track.isDeleted) {
      throw new NotFoundException('Listening track không tồn tại');
    }
    return track;
  }

  async create(dto: CreateListeningTrackDto, createdBy?: string) {
    return this.prisma.listeningTrack.create({
      data: { ...dto, createdBy },
    });
  }

  async update(id: string, dto: UpdateListeningTrackDto) {
    await this.findById(id);
    return this.prisma.listeningTrack.update({
      where: { id },
      data: dto,
    });
  }

  // Soft delete
  async remove(id: string) {
    await this.findById(id);
    return this.prisma.listeningTrack.update({
      where: { id },
      data: { isDeleted: true, deletedAt: new Date(), status: false },
    });
  }
}
