import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { buildPaginationMeta } from '../../common/dto/pagination-meta.dto';
import { REF_SELECT } from '../../common/dto/reference.dto';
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
    skillId?: string,
    lessonId?: string,
    grammarLessonId?: string,
    readingPassageId?: string,
    listeningTrackId?: string,
  ) {
    const where: Prisma.ExerciseWhereInput = {
      isDeleted: false,
      ...(search ? { title: { contains: search, mode: 'insensitive' } } : {}),
      ...(skillId ? { skillId } : {}),
      ...(lessonId ? { lessonId } : {}),
      ...(grammarLessonId ? { grammarLessonId } : {}),
      ...(readingPassageId ? { readingPassageId } : {}),
      ...(listeningTrackId ? { listeningTrackId } : {}),
    };

    const [items, total] = await Promise.all([
      this.prisma.exercise.findMany({
        where,
        include: { skill: { select: REF_SELECT } },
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
        skill: { select: REF_SELECT },
        _count: { select: { questions: true } },
      },
    });
    if (!exercise || exercise.isDeleted) {
      throw new NotFoundException('Exercise không tồn tại');
    }
    return exercise;
  }

  // CLIENT: exercise đang active gắn với 1 nguồn content (lesson/grammar/reading/listening).
  async findForClient(filters: {
    lessonId?: string;
    grammarLessonId?: string;
    readingPassageId?: string;
    listeningTrackId?: string;
    skillId?: string;
  }) {
    const where: Prisma.ExerciseWhereInput = {
      isDeleted: false,
      status: true,
      ...(filters.lessonId ? { lessonId: filters.lessonId } : {}),
      ...(filters.grammarLessonId
        ? { grammarLessonId: filters.grammarLessonId }
        : {}),
      ...(filters.readingPassageId
        ? { readingPassageId: filters.readingPassageId }
        : {}),
      ...(filters.listeningTrackId
        ? { listeningTrackId: filters.listeningTrackId }
        : {}),
      ...(filters.skillId ? { skillId: filters.skillId } : {}),
    };
    return this.prisma.exercise.findMany({
      where,
      include: {
        skill: { select: REF_SELECT },
        _count: { select: { questions: true } },
      },
      orderBy: [{ order: 'asc' }, { createdAt: 'desc' }],
    });
  }

  // CLIENT: chi tiết exercise (chỉ khi active) — không kèm câu hỏi/đáp án.
  async findByIdForClient(id: string) {
    const exercise = await this.prisma.exercise.findFirst({
      where: { id, isDeleted: false, status: true },
      include: {
        skill: { select: REF_SELECT },
        _count: { select: { questions: true } },
      },
    });
    if (!exercise) {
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
