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
import { CreateGrammarCategoryDto } from './dto/create-grammar-category.dto';
import { UpdateGrammarCategoryDto } from './dto/update-grammar-category.dto';
import {
  ImportGrammarCategoryErrorDto,
  ImportGrammarCategoryResultDto,
} from './dto/import-grammar-categories.dto';

const SLUG_REGEX = /^[a-z0-9]+(-[a-z0-9]+)*$/;

@Injectable()
export class GrammarCategoriesService {
  constructor(private readonly prisma: PrismaService) {}

  // CLIENT: chỉ category đang bật và chưa xoá
  async findPublished() {
    return this.prisma.grammarCategory.findMany({
      where: { status: true, isDeleted: false },
      orderBy: [{ order: 'asc' }, { name: 'asc' }],
    });
  }

  async findBySlug(slug: string) {
    const category = await this.prisma.grammarCategory.findUnique({
      where: { slug },
    });
    if (!category || category.isDeleted) {
      throw new NotFoundException('Grammar category không tồn tại');
    }
    return category;
  }

  // ADMIN: toàn bộ category chưa xoá mềm
  async findAll(page = 1, limit = 20, search?: string) {
    const where: Prisma.GrammarCategoryWhereInput = {
      isDeleted: false,
      ...(search
        ? {
            OR: [
              { name: { contains: search, mode: 'insensitive' } },
              { slug: { contains: search, mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    const [items, total] = await Promise.all([
      this.prisma.grammarCategory.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: [{ order: 'asc' }, { createdAt: 'desc' }],
      }),
      this.prisma.grammarCategory.count({ where }),
    ]);
    return { items, meta: buildPaginationMeta(total, page, limit) };
  }

  async findById(id: string) {
    const category = await this.prisma.grammarCategory.findUnique({
      where: { id },
    });
    if (!category || category.isDeleted) {
      throw new NotFoundException('Grammar category không tồn tại');
    }
    return category;
  }

  async create(dto: CreateGrammarCategoryDto, createdBy?: string) {
    try {
      return await this.prisma.grammarCategory.create({
        data: { ...dto, createdBy },
      });
    } catch (err) {
      this.handleUniqueViolation(err);
      throw err;
    }
  }

  async update(id: string, dto: UpdateGrammarCategoryDto) {
    await this.findById(id);
    try {
      return await this.prisma.grammarCategory.update({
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
    return this.prisma.grammarCategory.update({
      where: { id },
      data: { isDeleted: true, deletedAt: new Date(), status: false },
    });
  }

  // ── EXCEL IMPORT ────────────────────────────────────────────────────────
  //
  // Mỗi row = 1 category. Cột bắt buộc: name, slug. Tuỳ chọn: description,
  // iconUrl, order. Trùng name/slug → skip row đó (không upsert, tránh ghi đè).

  async importExcel(
    file: Express.Multer.File,
    createdBy?: string,
  ): Promise<ImportGrammarCategoryResultDto> {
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

    const errors: ImportGrammarCategoryErrorDto[] = [];
    let created = 0;

    for (let i = 0; i < rows.length; i++) {
      const rowNum = i + 2; // +2 vì dòng 1 là header, index 0 là dòng 2
      try {
        const data = this.parseCategoryRow(rows[i]);
        await this.prisma.grammarCategory.create({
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

  private parseCategoryRow(
    row: Record<string, unknown>,
  ): Prisma.GrammarCategoryCreateInput {
    const name = this.normalizeStr(row['name']);
    if (!name) throw new Error('Thiếu cột "name"');

    const slugRaw = this.normalizeStr(row['slug']);
    if (!slugRaw) throw new Error('Thiếu cột "slug"');
    const slug = slugRaw.toLowerCase();
    if (!SLUG_REGEX.test(slug)) {
      throw new Error(`slug "${slug}" không hợp lệ (phải kebab-case)`);
    }

    return {
      name,
      slug,
      description: this.normalizeStr(row['description']) ?? undefined,
      order: this.parseOptionalInt(row['order'], 'order'),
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
      return `Trùng giá trị: ${target ?? 'name/slug'}`;
    }
    return (err as Error).message;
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
