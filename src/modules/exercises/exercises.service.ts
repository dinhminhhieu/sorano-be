import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma, SkillType } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { buildPaginationMeta } from '../../common/dto/pagination-meta.dto';
import { CreateExerciseDto } from './dto/create-exercise.dto';
import { UpdateExerciseDto } from './dto/update-exercise.dto';

@Injectable()
export class ExercisesService {
  constructor(private readonly prisma: PrismaService) {}

  // ADMIN: toàn bộ exercise chưa xoá mềm
  async findAll(
    page = 1,
    limit = 20,
    search?: string,
    skill?: SkillType,
    lessonId?: string,
    grammarLessonId?: string,
    readingPassageId?: string,
    listeningTrackId?: string,
  ) {
    const where: Prisma.ExerciseWhereInput = {
      isDeleted: false,
      ...(search ? { title: { contains: search, mode: 'insensitive' } } : {}),
      ...(skill ? { skill } : {}),
      ...(lessonId ? { lessonId } : {}),
      ...(grammarLessonId ? { grammarLessonId } : {}),
      ...(readingPassageId ? { readingPassageId } : {}),
      ...(listeningTrackId ? { listeningTrackId } : {}),
    };

    const [items, total] = await Promise.all([
      this.prisma.exercise.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: [{ order: 'asc' }, { createdAt: 'desc' }],
      }),
      this.prisma.exercise.count({ where }),
    ]);
    return { items, meta: buildPaginationMeta(total, page, limit) };
  }

  async findById(id: string) {
    const exercise = await this.prisma.exercise.findUnique({
      where: { id },
      include: {
        _count: { select: { questions: true } },
      },
    });
    if (!exercise || exercise.isDeleted) {
      throw new NotFoundException('Exercise không tồn tại');
    }
    return exercise;
  }

  async create(dto: CreateExerciseDto, createdBy?: string) {
    return this.prisma.exercise.create({
      data: { ...dto, createdBy },
    });
  }

  async update(id: string, dto: UpdateExerciseDto) {
    await this.findById(id);
    return this.prisma.exercise.update({
      where: { id },
      data: dto,
    });
  }

  // Soft delete
  async remove(id: string) {
    await this.findById(id);
    return this.prisma.exercise.update({
      where: { id },
      data: { isDeleted: true, deletedAt: new Date(), status: false },
    });
  }
}
