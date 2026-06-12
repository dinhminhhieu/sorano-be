import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, QuestionType } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { buildPaginationMeta } from '../../common/dto/pagination-meta.dto';
import { CreateQuestionDto } from './dto/create-question.dto';
import { UpdateQuestionDto } from './dto/update-question.dto';
import { CreateQuestionOptionDto } from './dto/create-question-option.dto';

/**
 * QuestionType nào BẮT BUỘC phải có options[]. Các type còn lại không yêu cầu
 * options (dùng correctAnswer hoặc metadata thay thế).
 */
const OPTION_REQUIRED_TYPES = new Set<QuestionType>([
  QuestionType.MULTIPLE_CHOICE,
  QuestionType.MULTIPLE_SELECT,
  QuestionType.TRUE_FALSE,
  QuestionType.IMAGE_CHOICE,
  QuestionType.LISTENING_CHOICE,
  QuestionType.ORDERING,
  QuestionType.WORD_ARRANGEMENT,
]);

@Injectable()
export class QuestionsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(
    page = 1,
    limit = 20,
    search?: string,
    type?: QuestionType,
    exerciseId?: string,
    testSectionId?: string,
    difficulty?: number,
  ) {
    const where: Prisma.QuestionWhereInput = {
      isDeleted: false,
      ...(search ? { content: { contains: search, mode: 'insensitive' } } : {}),
      ...(type ? { type } : {}),
      ...(exerciseId ? { exerciseId } : {}),
      ...(testSectionId ? { testSectionId } : {}),
      ...(difficulty ? { difficulty } : {}),
    };

    const [items, total] = await Promise.all([
      this.prisma.question.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: [{ order: 'asc' }, { createdAt: 'desc' }],
        include: { options: { orderBy: { order: 'asc' } } },
      }),
      this.prisma.question.count({ where }),
    ]);
    return { items, meta: buildPaginationMeta(total, page, limit) };
  }

  async findById(id: string) {
    const question = await this.prisma.question.findUnique({
      where: { id },
      include: { options: { orderBy: { order: 'asc' } } },
    });
    if (!question || question.isDeleted) {
      throw new NotFoundException('Question không tồn tại');
    }
    return question;
  }

  async create(dto: CreateQuestionDto, createdBy?: string) {
    this.assertParentAssigned(dto.exerciseId, dto.testSectionId);
    this.assertOptionsValid(dto.type, dto.options);
    await this.assertParentExists(dto.exerciseId, dto.testSectionId);

    const { options, ...rest } = dto;
    return this.prisma.question.create({
      data: {
        ...rest,
        metadata: dto.metadata as Prisma.InputJsonValue | undefined,
        createdBy,
        ...(options && options.length > 0
          ? { options: { create: options } }
          : {}),
      },
      include: { options: { orderBy: { order: 'asc' } } },
    });
  }

  async update(id: string, dto: UpdateQuestionDto) {
    const existing = await this.findById(id);

    // Type effective sau update — dùng để validate options
    const effectiveType = dto.type ?? existing.type;
    if (dto.options !== undefined) {
      this.assertOptionsValid(effectiveType, dto.options);
    }

    if (dto.exerciseId || dto.testSectionId) {
      await this.assertParentExists(dto.exerciseId, dto.testSectionId);
    }

    const { options, ...rest } = dto;

    return this.prisma.$transaction(async (tx) => {
      // Replace all options nếu payload có truyền options
      if (options !== undefined) {
        await tx.questionOption.deleteMany({ where: { questionId: id } });
        if (options.length > 0) {
          await tx.questionOption.createMany({
            data: options.map((opt) => ({ ...opt, questionId: id })),
          });
        }
      }

      return tx.question.update({
        where: { id },
        data: {
          ...rest,
          metadata: dto.metadata as Prisma.InputJsonValue | undefined,
        },
        include: { options: { orderBy: { order: 'asc' } } },
      });
    });
  }

  // Soft delete
  async remove(id: string) {
    await this.findById(id);
    return this.prisma.question.update({
      where: { id },
      data: { isDeleted: true, deletedAt: new Date(), status: false },
    });
  }

  // ----------------- private guards -----------------

  /** Question phải gắn vào Exercise HOẶC TestSection (xor không bắt buộc — schema chỉ index, không ràng buộc). */
  private assertParentAssigned(exerciseId?: string, testSectionId?: string) {
    if (!exerciseId && !testSectionId) {
      throw new BadRequestException(
        'Phải chỉ định exerciseId hoặc testSectionId',
      );
    }
    if (exerciseId && testSectionId) {
      throw new BadRequestException(
        'Chỉ được chọn 1 trong exerciseId hoặc testSectionId',
      );
    }
  }

  private async assertParentExists(
    exerciseId?: string,
    testSectionId?: string,
  ) {
    if (exerciseId) {
      const ex = await this.prisma.exercise.findUnique({
        where: { id: exerciseId },
      });
      if (!ex || ex.isDeleted) {
        throw new BadRequestException('exerciseId không hợp lệ');
      }
    }
    if (testSectionId) {
      const sec = await this.prisma.testSection.findUnique({
        where: { id: testSectionId },
      });
      if (!sec) {
        throw new BadRequestException('testSectionId không hợp lệ');
      }
    }
  }

  /** Validate options theo từng QuestionType. */
  private assertOptionsValid(
    type: QuestionType,
    options?: CreateQuestionOptionDto[],
  ) {
    if (OPTION_REQUIRED_TYPES.has(type)) {
      if (!options || options.length < 2) {
        throw new BadRequestException(
          `Question type ${type} yêu cầu ít nhất 2 options`,
        );
      }
      const correctCount = options.filter((o) => o.isCorrect).length;
      if (type === QuestionType.MULTIPLE_CHOICE && correctCount !== 1) {
        throw new BadRequestException(
          'MULTIPLE_CHOICE phải có đúng 1 option isCorrect=true',
        );
      }
      if (type === QuestionType.TRUE_FALSE && options.length !== 2) {
        throw new BadRequestException('TRUE_FALSE phải có đúng 2 options');
      }
      if (type === QuestionType.MULTIPLE_SELECT && correctCount < 1) {
        throw new BadRequestException(
          'MULTIPLE_SELECT phải có ít nhất 1 option isCorrect=true',
        );
      }
    }
  }
}
