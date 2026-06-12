import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { buildPaginationMeta } from '../../common/dto/pagination-meta.dto';
import { CreateAudioSubmissionDto } from './dto/create-audio-submission.dto';

@Injectable()
export class AudioSubmissionsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: string, dto: CreateAudioSubmissionDto) {
    // Polymorphic check: exactly one of (speakingPromptId, questionId) NOT NULL
    const hasPrompt = !!dto.speakingPromptId;
    const hasQuestion = !!dto.questionId;
    if (hasPrompt === hasQuestion) {
      throw new BadRequestException(
        'Phải có đúng 1 trong (speakingPromptId, questionId)',
      );
    }
    return this.prisma.audioSubmission.create({
      data: {
        userId,
        speakingPromptId: dto.speakingPromptId,
        questionId: dto.questionId,
        testAttemptId: dto.testAttemptId,
        audioUrl: dto.audioUrl,
        transcript: dto.transcript,
        duration: dto.duration ?? 0,
      },
    });
  }

  // CLIENT: list của chính user
  async findByUser(userId: string, page = 1, limit = 20) {
    const where: Prisma.AudioSubmissionWhereInput = { userId };
    const [items, total] = await Promise.all([
      this.prisma.audioSubmission.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.audioSubmission.count({ where }),
    ]);
    return { items, meta: buildPaginationMeta(total, page, limit) };
  }

  // ADMIN: list tất cả với filter
  async findAll(
    page = 1,
    limit = 20,
    userId?: string,
    speakingPromptId?: string,
    questionId?: string,
  ) {
    const where: Prisma.AudioSubmissionWhereInput = {
      ...(userId ? { userId } : {}),
      ...(speakingPromptId ? { speakingPromptId } : {}),
      ...(questionId ? { questionId } : {}),
    };
    const [items, total] = await Promise.all([
      this.prisma.audioSubmission.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.audioSubmission.count({ where }),
    ]);
    return { items, meta: buildPaginationMeta(total, page, limit) };
  }

  async findById(id: string, requestingUserId: string, isAdmin: boolean) {
    const submission = await this.prisma.audioSubmission.findUnique({
      where: { id },
      include: { gradingSessions: true },
    });
    if (!submission) {
      throw new NotFoundException('Audio submission không tồn tại');
    }
    if (!isAdmin && submission.userId !== requestingUserId) {
      throw new ForbiddenException('Không có quyền xem submission này');
    }
    return submission;
  }
}
