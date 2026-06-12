import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import 'multer';
import * as XLSX from 'xlsx';
import { PrismaService } from '../../prisma/prisma.service';
import { buildPaginationMeta } from '../../common/dto/pagination-meta.dto';
import { CreateGrammarLessonDto } from './dto/create-grammar-lesson.dto';
import { UpdateGrammarLessonDto } from './dto/update-grammar-lesson.dto';
import {
  ImportGrammarLessonErrorDto,
  ImportGrammarLessonResultDto,
} from './dto/import-grammar-lessons.dto';

const CEFR_LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'] as const;
const SLUG_REGEX = /^[a-z0-9]+(-[a-z0-9]+)*$/;

@Injectable()
export class GrammarLessonsService {
  constructor(private readonly prisma: PrismaService) {}

  // CLIENT: chỉ lesson đang bật và chưa xoá
  async findPublished(categoryId?: string, levelId?: string) {
    return this.prisma.grammarLesson.findMany({
      where: {
        status: true,
        isDeleted: false,
        ...(categoryId ? { categoryId } : {}),
        ...(levelId ? { levelId } : {}),
      },
      orderBy: [{ order: 'asc' }, { title: 'asc' }],
    });
  }

  async findBySlug(slug: string) {
    const lesson = await this.prisma.grammarLesson.findUnique({
      where: { slug },
    });
    if (!lesson || lesson.isDeleted) {
      throw new NotFoundException('Grammar lesson không tồn tại');
    }
    return lesson;
  }

  // ADMIN: toàn bộ lesson chưa xoá mềm
  async findAll(
    page = 1,
    limit = 20,
    search?: string,
    categoryId?: string,
    levelId?: string,
  ) {
    const where: Prisma.GrammarLessonWhereInput = {
      isDeleted: false,
      ...(search
        ? {
            OR: [
              { title: { contains: search, mode: 'insensitive' } },
              { slug: { contains: search, mode: 'insensitive' } },
            ],
          }
        : {}),
      ...(categoryId ? { categoryId } : {}),
      ...(levelId ? { levelId } : {}),
    };

    const [items, total] = await Promise.all([
      this.prisma.grammarLesson.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: [{ order: 'asc' }, { createdAt: 'desc' }],
      }),
      this.prisma.grammarLesson.count({ where }),
    ]);
    return { items, meta: buildPaginationMeta(total, page, limit) };
  }

  async findById(id: string) {
    const lesson = await this.prisma.grammarLesson.findUnique({
      where: { id },
    });
    if (!lesson || lesson.isDeleted) {
      throw new NotFoundException('Grammar lesson không tồn tại');
    }
    return lesson;
  }

  async create(dto: CreateGrammarLessonDto, createdBy?: string) {
    await this.assertCategoryExists(dto.categoryId);
    try {
      return await this.prisma.grammarLesson.create({
        data: {
          ...dto,
          createdBy,
        },
      });
    } catch (err) {
      this.handleUniqueViolation(err);
      throw err;
    }
  }

  async update(id: string, dto: UpdateGrammarLessonDto) {
    await this.findById(id);
    if (dto.categoryId) {
      await this.assertCategoryExists(dto.categoryId);
    }
    try {
      return await this.prisma.grammarLesson.update({
        where: { id },
        data: dto,
      });
    } catch (err) {
      this.handleUniqueViolation(err);
      throw err;
    }
  }

  // Soft delete
  async remove(id: string) {
    await this.findById(id);
    return this.prisma.grammarLesson.update({
      where: { id },
      data: { isDeleted: true, deletedAt: new Date(), status: false },
    });
  }

  // ── EXCEL IMPORT ────────────────────────────────────────────────────────
  //
  // Mỗi row = 1 lesson. Cột bắt buộc: categorySlug, title, slug, content.
  // Tuỳ chọn: summary, imageUrl, videoUrl, order, xpReward, cefrLevel.
  // Dùng categorySlug (không phải UUID) cho dễ nhập tay — giống vocab topicSlug.
  // Trùng slug → skip row đó (slug unique toàn hệ thống lesson).

  async importExcel(
    file: Express.Multer.File,
    createdBy?: string,
  ): Promise<ImportGrammarLessonResultDto> {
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

    // Preload category theo slug để giảm query DB (tránh N query)
    const categorySlugs = [
      ...new Set(
        rows
          .map((r) => this.normalizeStr(r['categorySlug'])?.toLowerCase())
          .filter((v): v is string => !!v),
      ),
    ];
    const categories = await this.prisma.grammarCategory.findMany({
      where: { slug: { in: categorySlugs }, isDeleted: false },
      select: { id: true, slug: true },
    });
    const categoryMap = new Map(categories.map((c) => [c.slug, c.id]));

    const errors: ImportGrammarLessonErrorDto[] = [];
    let created = 0;

    for (let i = 0; i < rows.length; i++) {
      const rowNum = i + 2; // +2 vì dòng 1 là header, index 0 là dòng 2
      try {
        const data = this.parseLessonRow(rows[i], categoryMap);
        await this.prisma.grammarLesson.create({
          data: { ...data, createdBy },
        });
        created++;
      } catch (err) {
        errors.push({ row: rowNum, message: this.toRowMessage(err) });
      }
    }

    return {
      totalRows: rows.length,
      created,
      skipped: rows.length - created,
      errors,
    };
  }

  private parseLessonRow(
    row: Record<string, unknown>,
    categoryMap: Map<string, string>,
  ): Prisma.GrammarLessonCreateInput {
    const categorySlug = this.normalizeStr(row['categorySlug'])?.toLowerCase();
    if (!categorySlug) throw new Error('Thiếu cột "categorySlug"');
    const categoryId = categoryMap.get(categorySlug);
    if (!categoryId) {
      throw new Error(`categorySlug "${categorySlug}" không tồn tại`);
    }

    const title = this.normalizeStr(row['title']);
    if (!title) throw new Error('Thiếu cột "title"');

    const slugRaw = this.normalizeStr(row['slug']);
    if (!slugRaw) throw new Error('Thiếu cột "slug"');
    const slug = slugRaw.toLowerCase();
    if (!SLUG_REGEX.test(slug)) {
      throw new Error(`slug "${slug}" không hợp lệ (phải kebab-case)`);
    }

    const content = this.normalizeStr(row['content']);
    if (!content) throw new Error('Thiếu cột "content"');

    const cefrLevel = this.normalizeStr(row['cefrLevel'])?.toUpperCase();
    if (
      cefrLevel &&
      !CEFR_LEVELS.includes(cefrLevel as (typeof CEFR_LEVELS)[number])
    ) {
      throw new Error(`cefrLevel "${cefrLevel}" không hợp lệ`);
    }

    return {
      category: { connect: { id: categoryId } },
      title,
      slug,
      content,
      summary: this.normalizeStr(row['summary']) ?? undefined,
      order: this.parseOptionalInt(row['order'], 'order'),
      xpReward: this.parseOptionalInt(row['xpReward'], 'xpReward'),
      level: cefrLevel ? { connect: { cefrLevel } } : undefined,
    };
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

  private toRowMessage(err: unknown): string {
    if (
      err instanceof Prisma.PrismaClientKnownRequestError &&
      err.code === 'P2002'
    ) {
      const target = (err.meta?.target as string[] | undefined)?.join(', ');
      return `Trùng giá trị: ${target ?? 'slug'}`;
    }
    return (err as Error).message;
  }

  private async assertCategoryExists(categoryId: string) {
    const category = await this.prisma.grammarCategory.findUnique({
      where: { id: categoryId },
    });
    if (!category || category.isDeleted) {
      throw new BadRequestException('categoryId không hợp lệ');
    }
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
