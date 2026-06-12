import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { buildPaginationMeta } from '../../common/dto/pagination-meta.dto';
import { CreateWritingSubmissionDto } from './dto/create-writing-submission.dto';

@Injectable()
export class WritingSubmissionsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: string, dto: CreateWritingSubmissionDto) {
    // Polymorphic check: exactly one of (promptId, questionId) NOT NULL
    const hasPrompt = !!dto.promptId;
    const hasQuestion = !!dto.questionId;
    if (hasPrompt === hasQuestion) {
      throw new BadRequestException(
        'Phải có đúng 1 trong (promptId, questionId)',
      );
    }
    return this.prisma.writingSubmission.create({
      data: {
        userId,
        promptId: dto.promptId,
        questionId: dto.questionId,
        testAttemptId: dto.testAttemptId,
        content: dto.content,
        wordCount: dto.wordCount ?? countWords(dto.content),
        timeSpent: dto.timeSpent ?? 0,
        isDraft: dto.isDraft ?? false,
      },
    });
  }

  // CLIENT: list của chính user
  async findByUser(userId: string, page = 1, limit = 20) {
    const where: Prisma.WritingSubmissionWhereInput = { userId };
    const [items, total] = await Promise.all([
      this.prisma.writingSubmission.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { submittedAt: 'desc' },
      }),
      this.prisma.writingSubmission.count({ where }),
    ]);
    return { items, meta: buildPaginationMeta(total, page, limit) };
  }

  // ADMIN: list tất cả với filter
  async findAll(
    page = 1,
    limit = 20,
    userId?: string,
    promptId?: string,
    questionId?: string,
  ) {
    const where: Prisma.WritingSubmissionWhereInput = {
      ...(userId ? { userId } : {}),
      ...(promptId ? { promptId } : {}),
      ...(questionId ? { questionId } : {}),
    };
    const [items, total] = await Promise.all([
      this.prisma.writingSubmission.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { submittedAt: 'desc' },
      }),
      this.prisma.writingSubmission.count({ where }),
    ]);
    return { items, meta: buildPaginationMeta(total, page, limit) };
  }

  async findById(id: string, requestingUserId: string, isAdmin: boolean) {
    const submission = await this.prisma.writingSubmission.findUnique({
      where: { id },
      include: { gradingSessions: true },
    });
    if (!submission) {
      throw new NotFoundException('Writing submission không tồn tại');
    }
    if (!isAdmin && submission.userId !== requestingUserId) {
      throw new ForbiddenException('Không có quyền xem submission này');
    }
    return submission;
  }
}

// Đếm số từ đơn giản (tách theo khoảng trắng).
function countWords(content: string): number {
  const trimmed = content.trim();
  return trimmed ? trimmed.split(/\s+/).length : 0;
}
