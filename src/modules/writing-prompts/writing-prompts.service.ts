import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { buildPaginationMeta } from '../../common/dto/pagination-meta.dto';
import { DIFFICULTY_REF_SELECT } from '../../common/dto/reference.dto';
import { CreateWritingPromptDto } from './dto/create-writing-prompt.dto';
import { UpdateWritingPromptDto } from './dto/update-writing-prompt.dto';

const PROMPT_REF_INCLUDE = {
  difficulty: { select: DIFFICULTY_REF_SELECT },
} satisfies Prisma.WritingPromptInclude;

@Injectable()
export class WritingPromptsService {
  constructor(private readonly prisma: PrismaService) {}

  // CLIENT: chỉ prompt đang bật và chưa xoá
  async findPublished(type?: string, difficultyId?: string) {
    return this.prisma.writingPrompt.findMany({
      where: {
        status: true,
        isDeleted: false,
        ...(type ? { type } : {}),
        ...(difficultyId ? { difficultyId } : {}),
      },
      include: PROMPT_REF_INCLUDE,
      orderBy: [{ difficulty: { value: 'asc' } }, { createdAt: 'desc' }],
    });
  }

  // ADMIN: toàn bộ prompt chưa xoá mềm
  async findAll(
    page = 1,
    limit = 20,
    search?: string,
    type?: string,
    difficultyId?: string,
  ) {
    const where: Prisma.WritingPromptWhereInput = {
      isDeleted: false,
      ...(search ? { title: { contains: search, mode: 'insensitive' } } : {}),
      ...(type ? { type } : {}),
      ...(difficultyId ? { difficultyId } : {}),
    };

    const [items, total] = await Promise.all([
      this.prisma.writingPrompt.findMany({
        where,
        include: PROMPT_REF_INCLUDE,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.writingPrompt.count({ where }),
    ]);
    return { items, meta: buildPaginationMeta(total, page, limit) };
  }

  async findById(id: string) {
    const prompt = await this.prisma.writingPrompt.findUnique({
      where: { id },
      include: PROMPT_REF_INCLUDE,
    });
    if (!prompt || prompt.isDeleted) {
      throw new NotFoundException('Writing prompt không tồn tại');
    }
    return prompt;
  }

  async create(dto: CreateWritingPromptDto, createdBy?: string) {
    return this.prisma.writingPrompt.create({
      data: { ...dto, createdBy },
    });
  }

  async update(id: string, dto: UpdateWritingPromptDto) {
    await this.findById(id);
    return this.prisma.writingPrompt.update({
      where: { id },
      data: dto,
    });
  }

  // Soft delete
  async remove(id: string) {
    await this.findById(id);
    return this.prisma.writingPrompt.update({
      where: { id },
      data: { isDeleted: true, deletedAt: new Date(), status: false },
    });
  }
}
