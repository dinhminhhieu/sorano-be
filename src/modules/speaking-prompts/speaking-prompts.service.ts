import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { buildPaginationMeta } from '../../common/dto/pagination-meta.dto';
import { CreateSpeakingPromptDto } from './dto/create-speaking-prompt.dto';
import { UpdateSpeakingPromptDto } from './dto/update-speaking-prompt.dto';

@Injectable()
export class SpeakingPromptsService {
  constructor(private readonly prisma: PrismaService) {}

  // CLIENT: chỉ prompt đang bật và chưa xoá
  async findPublished(difficulty?: number) {
    return this.prisma.speakingPrompt.findMany({
      where: {
        status: true,
        isDeleted: false,
        ...(difficulty ? { difficulty } : {}),
      },
      orderBy: [{ difficulty: 'asc' }, { createdAt: 'desc' }],
    });
  }

  // ADMIN: toàn bộ prompt chưa xoá mềm
  async findAll(page = 1, limit = 20, search?: string, difficulty?: number) {
    const where: Prisma.SpeakingPromptWhereInput = {
      isDeleted: false,
      ...(search
        ? {
            OR: [
              { title: { contains: search, mode: 'insensitive' } },
              { context: { contains: search, mode: 'insensitive' } },
            ],
          }
        : {}),
      ...(difficulty ? { difficulty } : {}),
    };

    const [items, total] = await Promise.all([
      this.prisma.speakingPrompt.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.speakingPrompt.count({ where }),
    ]);
    return { items, meta: buildPaginationMeta(total, page, limit) };
  }

  async findById(id: string) {
    const prompt = await this.prisma.speakingPrompt.findUnique({
      where: { id },
    });
    if (!prompt || prompt.isDeleted) {
      throw new NotFoundException('Speaking prompt không tồn tại');
    }
    return prompt;
  }

  async create(dto: CreateSpeakingPromptDto, createdBy?: string) {
    return this.prisma.speakingPrompt.create({
      data: { ...dto, createdBy },
    });
  }

  async update(id: string, dto: UpdateSpeakingPromptDto) {
    await this.findById(id);
    return this.prisma.speakingPrompt.update({
      where: { id },
      data: dto,
    });
  }

  // Soft delete
  async remove(id: string) {
    await this.findById(id);
    return this.prisma.speakingPrompt.update({
      where: { id },
      data: { isDeleted: true, deletedAt: new Date(), status: false },
    });
  }
}
