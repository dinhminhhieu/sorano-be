import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, QuestionType } from '@prisma/client';
import 'multer';
import * as XLSX from 'xlsx';
import { PrismaService } from '../../prisma/prisma.service';
import { buildPaginationMeta } from '../../common/dto/pagination-meta.dto';
import { DIFFICULTY_REF_SELECT } from '../../common/dto/reference.dto';
import { CreateQuestionDto } from './dto/create-question.dto';
import { UpdateQuestionDto } from './dto/update-question.dto';
import { CreateQuestionOptionDto } from './dto/create-question-option.dto';
import {
  ImportQuestionErrorDto,
  ImportQuestionResultDto,
} from './dto/import-questions.dto';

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

/** Số cột option tối đa hỗ trợ khi import Excel: option1..option6. */
const MAX_IMPORT_OPTIONS = 6;
const QUESTION_TYPES = new Set<string>(Object.values(QuestionType));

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
    difficultyId?: string,
  ) {
    const where: Prisma.QuestionWhereInput = {
      isDeleted: false,
      ...(search ? { content: { contains: search, mode: 'insensitive' } } : {}),
      ...(type ? { type } : {}),
      ...(exerciseId ? { exerciseId } : {}),
      ...(testSectionId ? { testSectionId } : {}),
      ...(difficultyId ? { difficultyId } : {}),
    };

    const [items, total] = await Promise.all([
      this.prisma.question.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: [{ order: 'asc' }, { createdAt: 'desc' }],
        include: {
          options: { orderBy: { order: 'asc' } },
          difficulty: { select: DIFFICULTY_REF_SELECT },
        },
      }),
      this.prisma.question.count({ where }),
    ]);
    return { items, meta: buildPaginationMeta(total, page, limit) };
  }

  async findById(id: string) {
    const question = await this.prisma.question.findUnique({
      where: { id },
      include: {
        options: { orderBy: { order: 'asc' } },
        difficulty: { select: DIFFICULTY_REF_SELECT },
      },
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

  // ── EXCEL IMPORT ────────────────────────────────────────────────────────
  //
  // Mỗi row = 1 question. Parent (1 trong 2): exerciseId HOẶC testSectionId.
  // Cột bắt buộc: type, content. Tuỳ chọn: translation, explanation, imageUrl,
  // audioUrl, videoUrl, hint, points, difficultyId, order, correctAnswer.
  // Options: option1..option6 + correctOptions (số thứ tự cột option đúng,
  // 1-based, phân tách bằng dấu phẩy — vd "2" hoặc "1,3").

  async importExcel(
    file: Express.Multer.File,
    createdBy?: string,
  ): Promise<ImportQuestionResultDto> {
    if (!file) throw new BadRequestException('Thiếu file Excel');

    let rows: Record<string, unknown>[];
    try {
      const wb = XLSX.read(file.buffer, { type: 'buffer' });
      const sheet = wb.Sheets[wb.SheetNames[0]];
      if (!sheet) throw new Error('Excel không có sheet nào');
      rows = XLSX.utils.sheet_to_json(sheet, { defval: null, raw: false });
    } catch (err) {
      throw new BadRequestException(
        `Không đọc được Excel: ${(err as Error).message}`,
      );
    }

    // Preload FK để validate mà không query DB N lần
    const exerciseIds = this.collectColumn(rows, 'exerciseId');
    const testSectionIds = this.collectColumn(rows, 'testSectionId');
    const difficultyIds = this.collectColumn(rows, 'difficultyId');
    const [exercises, testSections, difficulties] = await Promise.all([
      this.prisma.exercise.findMany({
        where: { id: { in: exerciseIds }, isDeleted: false },
        select: { id: true },
      }),
      this.prisma.testSection.findMany({
        where: { id: { in: testSectionIds } },
        select: { id: true },
      }),
      this.prisma.difficulty.findMany({
        where: { id: { in: difficultyIds } },
        select: { id: true },
      }),
    ]);
    const refs = {
      exerciseSet: new Set(exercises.map((e) => e.id)),
      testSectionSet: new Set(testSections.map((s) => s.id)),
      difficultySet: new Set(difficulties.map((d) => d.id)),
    };

    const errors: ImportQuestionErrorDto[] = [];
    let created = 0;

    for (let i = 0; i < rows.length; i++) {
      const rowNum = i + 2; // +2 vì dòng 1 là header, index 0 là dòng 2
      try {
        const data = this.parseQuestionRow(rows[i], refs);
        await this.prisma.question.create({ data: { ...data, createdBy } });
        created++;
      } catch (err) {
        errors.push({ row: rowNum, message: (err as Error).message });
      }
    }

    return {
      totalRows: rows.length,
      created,
      skipped: rows.length - created,
      errors,
    };
  }

  private parseQuestionRow(
    row: Record<string, unknown>,
    refs: {
      exerciseSet: Set<string>;
      testSectionSet: Set<string>;
      difficultySet: Set<string>;
    },
  ): Prisma.QuestionCreateInput {
    const exerciseId = this.normalizeStr(row['exerciseId']);
    const testSectionId = this.normalizeStr(row['testSectionId']);
    if (!exerciseId && !testSectionId) {
      throw new Error('Thiếu exerciseId hoặc testSectionId');
    }
    if (exerciseId && testSectionId) {
      throw new Error('Chỉ được chọn 1 trong exerciseId hoặc testSectionId');
    }
    if (exerciseId && !refs.exerciseSet.has(exerciseId)) {
      throw new Error(`exerciseId "${exerciseId}" không tồn tại`);
    }
    if (testSectionId && !refs.testSectionSet.has(testSectionId)) {
      throw new Error(`testSectionId "${testSectionId}" không tồn tại`);
    }

    const typeRaw = this.normalizeStr(row['type'])?.toUpperCase();
    if (!typeRaw) throw new Error('Thiếu cột "type"');
    if (!QUESTION_TYPES.has(typeRaw)) {
      throw new Error(`type "${typeRaw}" không hợp lệ`);
    }
    const type = typeRaw as QuestionType;

    const content = this.normalizeStr(row['content']);
    if (!content) throw new Error('Thiếu cột "content"');

    const difficultyId = this.normalizeStr(row['difficultyId']);
    if (difficultyId && !refs.difficultySet.has(difficultyId)) {
      throw new Error(`difficultyId "${difficultyId}" không tồn tại`);
    }

    const options = this.parseOptionsFromRow(row);
    this.assertOptionsValid(type, options);

    return {
      type,
      content,
      translation: this.normalizeStr(row['translation']) ?? undefined,
      explanation: this.normalizeStr(row['explanation']) ?? undefined,
      imageUrl: this.normalizeStr(row['imageUrl']) ?? undefined,
      audioUrl: this.normalizeStr(row['audioUrl']) ?? undefined,
      videoUrl: this.normalizeStr(row['videoUrl']) ?? undefined,
      hint: this.normalizeStr(row['hint']) ?? undefined,
      points: this.parseOptionalInt(row['points'], 'points'),
      order: this.parseOptionalInt(row['order'], 'order'),
      correctAnswer: this.normalizeStr(row['correctAnswer']) ?? undefined,
      ...(exerciseId ? { exercise: { connect: { id: exerciseId } } } : {}),
      ...(testSectionId
        ? { testSection: { connect: { id: testSectionId } } }
        : {}),
      ...(difficultyId
        ? { difficulty: { connect: { id: difficultyId } } }
        : {}),
      ...(options && options.length > 0
        ? { options: { create: options } }
        : {}),
    };
  }

  /** Đọc option1..option6 + correctOptions (1-based index theo số cột). */
  private parseOptionsFromRow(
    row: Record<string, unknown>,
  ): CreateQuestionOptionDto[] | undefined {
    const correctRaw = this.normalizeStr(row['correctOptions']);
    const correctIdx = new Set<number>();
    if (correctRaw) {
      for (const part of correctRaw.split(',')) {
        const n = Number(part.trim());
        if (!Number.isInteger(n) || n < 1 || n > MAX_IMPORT_OPTIONS) {
          throw new Error(
            `correctOptions "${correctRaw}" không hợp lệ (dùng số cột option 1..${MAX_IMPORT_OPTIONS}, phân tách bằng dấu phẩy)`,
          );
        }
        correctIdx.add(n);
      }
    }

    const options: CreateQuestionOptionDto[] = [];
    for (let i = 1; i <= MAX_IMPORT_OPTIONS; i++) {
      const content = this.normalizeStr(row[`option${i}`]);
      if (!content) continue;
      options.push({ content, order: i - 1, isCorrect: correctIdx.has(i) });
    }
    return options.length > 0 ? options : undefined;
  }

  private collectColumn(
    rows: Record<string, unknown>[],
    key: string,
  ): string[] {
    return [
      ...new Set(
        rows
          .map((r) => this.normalizeStr(r[key]))
          .filter((v): v is string => !!v),
      ),
    ];
  }

  private normalizeStr(value: unknown): string | undefined {
    if (value == null) return undefined;
    const s = String(value).trim();
    return s.length > 0 ? s : undefined;
  }

  private parseOptionalInt(value: unknown, field: string): number | undefined {
    const s = this.normalizeStr(value);
    if (s === undefined) return undefined;
    const n = Number(s);
    if (!Number.isInteger(n) || n < 0) {
      throw new Error(`${field} "${s}" phải là số nguyên ≥ 0`);
    }
    return n;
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
