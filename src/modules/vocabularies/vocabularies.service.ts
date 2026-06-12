/* eslint-disable @typescript-eslint/restrict-template-expressions */
import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { PartOfSpeech, Prisma } from '@prisma/client';
import 'multer';
import * as XLSX from 'xlsx';
import { PrismaService } from '../../prisma/prisma.service';
import { buildPaginationMeta } from '../../common/dto/pagination-meta.dto';
import { CreateVocabularyDto } from './dto/create-vocabulary.dto';
import { UpdateVocabularyDto } from './dto/update-vocabulary.dto';
import { ImportErrorDto, ImportResultDto } from './dto/import-vocabularies.dto';
import {
  ImportFromWordsErrorDto,
  ImportFromWordsResultDto,
} from './dto/import-from-words.dto';
import { TranslateBatchResultDto } from './dto/translate-batch.dto';
import { DictionaryService } from './services/dictionary.service';
import {
  TranslationInput,
  TranslationOutput,
  TranslationService,
} from './services/translation.service';

const CEFR_LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'] as const;

interface ListFilters {
  page?: number;
  limit?: number;
  topicId?: string;
  levelId?: string;
  search?: string;
  status?: boolean;
}

@Injectable()
export class VocabulariesService {
  private readonly logger = new Logger(VocabulariesService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly dictionary: DictionaryService,
    private readonly translation: TranslationService,
  ) {}

  // CLIENT: chỉ vocab active
  async findPublished(filters: ListFilters) {
    return this.list({ ...filters, onlyPublished: true });
  }

  // ADMIN: toàn bộ vocabulary chưa xoá mềm
  async findAll(filters: ListFilters) {
    return this.list({ ...filters, onlyPublished: false });
  }

  async findById(id: string, includeNested = true) {
    const vocab = await this.prisma.vocabulary.findUnique({
      where: { id },
      include: includeNested
        ? {
            meanings: {
              where: { isDeleted: false },
              orderBy: { order: 'asc' },
              include: {
                definitions: {
                  where: { isDeleted: false },
                  orderBy: { order: 'asc' },
                },
              },
            },
          }
        : undefined,
    });
    if (!vocab || vocab.isDeleted) {
      throw new NotFoundException('Vocabulary không tồn tại');
    }
    return vocab;
  }

  async create(dto: CreateVocabularyDto, createdBy?: string) {
    await this.ensureTopicExists(dto.topicId);

    try {
      return await this.prisma.vocabulary.create({
        data: {
          topicId: dto.topicId,
          word: dto.word,
          translation: dto.translation,
          phonetic: dto.phonetic,
          imageUrl: dto.imageUrl,
          audioUrlUs: dto.audioUrlUs,
          audioUrlUk: dto.audioUrlUk,
          audioUrlAu: dto.audioUrlAu,
          levelId: dto.levelId,
          createdBy,
          meanings: dto.meanings
            ? {
                create: dto.meanings.map((m) => ({
                  partOfSpeech: m.partOfSpeech,
                  synonyms: m.synonyms ?? [],
                  antonyms: m.antonyms ?? [],
                  order: m.order ?? 0,
                  definitions: {
                    create: m.definitions.map((d) => ({
                      definition: d.definition,
                      translation: d.translation,
                      example: d.example,
                      exampleTranslation: d.exampleTranslation,
                      exampleAudioUrl: d.exampleAudioUrl,
                      order: d.order ?? 0,
                    })),
                  },
                })),
              }
            : undefined,
        },
        include: {
          meanings: { include: { definitions: true } },
        },
      });
    } catch (err) {
      this.handleUniqueViolation(err);
      throw err;
    }
  }

  async update(id: string, dto: UpdateVocabularyDto) {
    await this.findById(id, false);
    if (dto.topicId) await this.ensureTopicExists(dto.topicId);

    try {
      return await this.prisma.vocabulary.update({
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
    await this.findById(id, false);
    return this.prisma.vocabulary.update({
      where: { id },
      data: { isDeleted: true, deletedAt: new Date(), status: false },
    });
  }

  // ── EXCEL IMPORT ────────────────────────────────────────────────────────

  async importExcel(
    file: Express.Multer.File,
    createdBy?: string,
  ): Promise<ImportResultDto> {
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

    // Preload topics theo slug để giảm query DB
    const topicSlugs = [
      ...new Set(
        rows
          .map((r) => this.normalizeStr(r['topicSlug']))
          .filter((v): v is string => !!v),
      ),
    ];
    const topics = await this.prisma.topic.findMany({
      where: { slug: { in: topicSlugs }, isDeleted: false },
      select: { id: true, slug: true },
    });
    const topicMap = new Map(topics.map((t) => [t.slug, t.id]));

    const errors: ImportErrorDto[] = [];
    let created = 0;

    for (let i = 0; i < rows.length; i++) {
      const rowNum = i + 2; // +2 vì dòng 1 là header, index 0 là dòng 2
      const row = rows[i];

      try {
        const parsed = this.parseRow(row, topicMap);
        await this.prisma.vocabulary.create({
          data: { ...parsed, createdBy },
        });
        created++;
      } catch (err) {
        errors.push({
          row: rowNum,
          message:
            err instanceof Prisma.PrismaClientKnownRequestError &&
            err.code === 'P2002'
              ? `Vocab "${row['word']}" đã tồn tại trong topic`
              : (err as Error).message,
        });
      }
    }

    return {
      totalRows: rows.length,
      created,
      skipped: rows.length - created,
      errors,
    };
  }

  // ── IMPORT FROM WORDS (DICTIONARY ENRICH) ──────────────────────────────
  //
  // Excel chỉ cần: word, topicSlug, cefrLevel?, translation?
  // Service tự fetch dictionaryapi.dev → phonetic, audio, meanings, definitions
  // Translation cho def/example để null. Dùng `translateBatch` sau để AI dịch.

  async importFromWords(
    file: Express.Multer.File,
    createdBy?: string,
  ): Promise<ImportFromWordsResultDto> {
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
    if (rows.length === 0) {
      throw new BadRequestException('Excel rỗng');
    }
    if (rows.length > 100) {
      throw new BadRequestException(
        'File quá lớn (>100 từ). Hãy chia nhỏ rồi upload lại.',
      );
    }

    // Preload topics
    const topicSlugs = [
      ...new Set(
        rows
          .map((r) => this.normalizeStr(r['topicSlug']))
          .filter((v): v is string => !!v),
      ),
    ];
    const topics = await this.prisma.topic.findMany({
      where: { slug: { in: topicSlugs }, isDeleted: false },
      select: { id: true, slug: true },
    });
    const topicMap = new Map(topics.map((t) => [t.slug, t.id]));

    const errors: ImportFromWordsErrorDto[] = [];
    const createdIds: string[] = [];

    // Concurrent batch 2 + delay 250ms giữa batch để tránh rate-limit
    // Dictionary API public không công bố limit cụ thể, từ 3 req song song
    // trở lên đã bắt đầu trả 429 sporadic.
    const BATCH = 2;
    const BATCH_DELAY_MS = 250;
    for (let i = 0; i < rows.length; i += BATCH) {
      const slice = rows.slice(i, i + BATCH);
      const results = await Promise.allSettled(
        slice.map((row, idx) =>
          this.importOneWord(row, i + idx + 2, topicMap, createdBy),
        ),
      );
      for (const r of results) {
        if (r.status === 'fulfilled') {
          if (r.value.vocabId) createdIds.push(r.value.vocabId);
          else errors.push(r.value.error!);
        } else {
          this.logger.error('importOneWord rejected', r.reason);
          errors.push({
            row: 0,
            word: '',
            reason: `Lỗi nội bộ: ${(r.reason as Error).message}`,
          });
        }
      }
      if (i + BATCH < rows.length) {
        await new Promise((r) => setTimeout(r, BATCH_DELAY_MS));
      }
    }

    const items = await this.prisma.vocabulary.findMany({
      where: { id: { in: createdIds } },
      include: {
        meanings: {
          where: { isDeleted: false },
          orderBy: { order: 'asc' },
          include: {
            definitions: {
              where: { isDeleted: false },
              orderBy: { order: 'asc' },
            },
          },
        },
      },
    });

    return {
      totalWords: rows.length,
      imported: createdIds.length,
      skipped: rows.length - createdIds.length,
      errors,
      items: items as ImportFromWordsResultDto['items'],
    };
  }

  private async importOneWord(
    row: Record<string, unknown>,
    rowNum: number,
    topicMap: Map<string, string>,
    createdBy?: string,
  ): Promise<{ vocabId?: string; error?: ImportFromWordsErrorDto }> {
    const word = this.normalizeStr(row['word'])?.toLowerCase();
    const topicSlug = this.normalizeStr(row['topicSlug']);

    if (!word) {
      return { error: { row: rowNum, word: '', reason: 'Thiếu cột "word"' } };
    }
    if (!topicSlug) {
      return {
        error: { row: rowNum, word, reason: 'Thiếu cột "topicSlug"' },
      };
    }
    const topicId = topicMap.get(topicSlug);
    if (!topicId) {
      return {
        error: {
          row: rowNum,
          word,
          reason: `Topic slug "${topicSlug}" không tồn tại`,
        },
      };
    }

    // Optional fields validation
    const cefrLevel = this.normalizeStr(row['cefrLevel']);
    if (
      cefrLevel &&
      !CEFR_LEVELS.includes(cefrLevel as (typeof CEFR_LEVELS)[number])
    ) {
      return {
        error: {
          row: rowNum,
          word,
          reason: `cefrLevel "${cefrLevel}" không hợp lệ`,
        },
      };
    }
    // Check duplicate
    const existing = await this.prisma.vocabulary.findUnique({
      where: { topicId_word: { topicId, word } },
      select: { id: true, isDeleted: true },
    });
    if (existing && !existing.isDeleted) {
      return {
        error: { row: rowNum, word, reason: 'Đã tồn tại trong topic' },
      };
    }

    // Fetch dictionary
    let enriched;
    try {
      enriched = await this.dictionary.fetchWord(word);
    } catch (err) {
      return {
        error: {
          row: rowNum,
          word,
          reason: `Dictionary error: ${(err as Error).message}`,
        },
      };
    }
    if (!enriched) {
      return {
        error: {
          row: rowNum,
          word,
          reason: 'Dictionary không có từ này (404)',
        },
      };
    }
    if (enriched.meanings.length === 0) {
      return {
        error: {
          row: rowNum,
          word,
          reason: 'Dictionary không có meaning nào hợp lệ',
        },
      };
    }

    // Save to DB
    try {
      const created = await this.prisma.vocabulary.create({
        data: {
          topic: { connect: { id: topicId } },
          word: enriched.word,
          translation: this.normalizeStr(row['translation']),
          phonetic: enriched.phonetic,
          audioUrlUs: enriched.audioUrlUs,
          audioUrlUk: enriched.audioUrlUk,
          audioUrlAu: enriched.audioUrlAu,
          level: cefrLevel ? { connect: { cefrLevel } } : undefined,
          createdBy,
          meanings: {
            create: enriched.meanings.map((m, mIdx) => ({
              partOfSpeech: m.partOfSpeech,
              synonyms: m.synonyms,
              antonyms: m.antonyms,
              order: mIdx,
              definitions: {
                create: m.definitions.map((d, dIdx) => ({
                  definition: d.definition,
                  example: d.example,
                  order: dIdx,
                })),
              },
            })),
          },
        },
        select: { id: true },
      });
      return { vocabId: created.id };
    } catch (err) {
      return {
        error: {
          row: rowNum,
          word,
          reason: `DB error: ${(err as Error).message}`,
        },
      };
    }
  }

  // ── TRANSLATE BATCH (Gemini AI) ────────────────────────────────────────
  //
  // Load vocab + meanings + definitions theo IDs, gom mọi definition vào batch,
  // gọi Gemini dịch sang tiếng Việt + sinh example nếu thiếu, save lại DB.
  // Overwrite mọi trường, kể cả admin đã sửa tay.

  async translateBatch(
    vocabularyIds: string[],
  ): Promise<TranslateBatchResultDto> {
    const vocabs = await this.prisma.vocabulary.findMany({
      where: { id: { in: vocabularyIds }, isDeleted: false },
      include: {
        meanings: {
          where: { isDeleted: false },
          include: {
            definitions: { where: { isDeleted: false } },
          },
        },
      },
    });

    // Gom mọi definition cần dịch
    const inputs: TranslationInput[] = [];
    for (const v of vocabs) {
      for (const m of v.meanings) {
        for (const d of m.definitions) {
          inputs.push({
            id: d.id,
            word: v.word,
            partOfSpeech: m.partOfSpeech,
            definition: d.definition,
            example: d.example,
          });
        }
      }
    }

    if (inputs.length === 0) {
      return { translated: 0, failed: 0, items: [] };
    }

    let outputs: TranslationOutput[];
    try {
      outputs = await this.translation.translateBatch(inputs);
    } catch (err) {
      throw new BadRequestException(
        `Translation thất bại: ${(err as Error).message}`,
      );
    }

    const outputMap = new Map(outputs.map((o) => [o.id, o]));
    let translated = 0;

    // Batch update DB
    await this.prisma.$transaction(
      inputs
        .map((inp) => {
          const out = outputMap.get(inp.id);
          if (!out) return null;
          translated++;
          return this.prisma.definition.update({
            where: { id: inp.id },
            data: {
              translation: out.definitionTranslation,
              example: out.example,
              exampleTranslation: out.exampleTranslation,
            },
          });
        })
        .filter((p): p is NonNullable<typeof p> => p !== null),
    );

    // Trả về vocab updated
    const items = await this.prisma.vocabulary.findMany({
      where: { id: { in: vocabularyIds } },
      include: {
        meanings: {
          where: { isDeleted: false },
          orderBy: { order: 'asc' },
          include: {
            definitions: {
              where: { isDeleted: false },
              orderBy: { order: 'asc' },
            },
          },
        },
      },
    });

    return {
      translated,
      failed: inputs.length - translated,
      items: items as TranslateBatchResultDto['items'],
    };
  }

  // ── INTERNAL ────────────────────────────────────────────────────────────

  private async list(filters: ListFilters & { onlyPublished: boolean }) {
    const {
      page = 1,
      limit = 20,
      topicId,
      levelId,
      search,
      status,
      onlyPublished,
    } = filters;

    const where: Prisma.VocabularyWhereInput = {
      isDeleted: false,
      ...(onlyPublished
        ? { status: true }
        : status !== undefined
          ? { status }
          : {}),
      ...(topicId && { topicId }),
      ...(levelId && { levelId }),
      ...(search && {
        OR: [
          { word: { contains: search, mode: 'insensitive' } },
          { translation: { contains: search, mode: 'insensitive' } },
        ],
      }),
    };

    const [items, total] = await Promise.all([
      this.prisma.vocabulary.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: [{ level: { order: 'asc' } }, { word: 'asc' }],
      }),
      this.prisma.vocabulary.count({ where }),
    ]);
    return { items, meta: buildPaginationMeta(total, page, limit) };
  }

  private async ensureTopicExists(topicId: string) {
    const topic = await this.prisma.topic.findUnique({
      where: { id: topicId },
      select: { id: true, isDeleted: true },
    });
    if (!topic || topic.isDeleted) {
      throw new BadRequestException('Topic không tồn tại');
    }
  }

  private parseRow(
    row: Record<string, unknown>,
    topicMap: Map<string, string>,
  ): Prisma.VocabularyCreateInput {
    const word = this.normalizeStr(row['word']);
    if (!word) throw new Error('Thiếu cột "word"');

    const topicSlug = this.normalizeStr(row['topicSlug']);
    if (!topicSlug) throw new Error('Thiếu cột "topicSlug"');

    const topicId = topicMap.get(topicSlug);
    if (!topicId) throw new Error(`Topic slug "${topicSlug}" không tồn tại`);

    const partOfSpeechRaw = this.normalizeStr(row['partOfSpeech']);
    if (!partOfSpeechRaw) throw new Error('Thiếu cột "partOfSpeech"');
    if (!(partOfSpeechRaw in PartOfSpeech)) {
      throw new Error(
        `partOfSpeech "${partOfSpeechRaw}" không hợp lệ (xem enum PartOfSpeech)`,
      );
    }
    const partOfSpeech = partOfSpeechRaw as PartOfSpeech;

    const definition = this.normalizeStr(row['definition']);
    if (!definition) throw new Error('Thiếu cột "definition"');

    const cefrLevel = this.normalizeStr(row['cefrLevel']);
    if (
      cefrLevel &&
      !CEFR_LEVELS.includes(cefrLevel as (typeof CEFR_LEVELS)[number])
    ) {
      throw new Error(`cefrLevel "${cefrLevel}" không hợp lệ`);
    }

    return {
      word: word.toLowerCase(),
      translation: this.normalizeStr(row['translation']) ?? undefined,
      phonetic: this.normalizeStr(row['phonetic']) ?? undefined,
      level: cefrLevel ? { connect: { cefrLevel } } : undefined,
      imageUrl: this.normalizeStr(row['imageUrl']) ?? undefined,
      audioUrlUs: this.normalizeStr(row['audioUrlUs']) ?? undefined,
      audioUrlUk: this.normalizeStr(row['audioUrlUk']) ?? undefined,
      audioUrlAu: this.normalizeStr(row['audioUrlAu']) ?? undefined,
      topic: { connect: { id: topicId } },
      meanings: {
        create: [
          {
            partOfSpeech,
            synonyms: this.splitList(row['synonyms']),
            antonyms: this.splitList(row['antonyms']),
            order: 0,
            definitions: {
              create: [
                {
                  definition,
                  translation:
                    this.normalizeStr(row['definitionTranslation']) ??
                    undefined,
                  example: this.normalizeStr(row['example']) ?? undefined,
                  exampleTranslation:
                    this.normalizeStr(row['exampleTranslation']) ?? undefined,
                  order: 0,
                },
              ],
            },
          },
        ],
      },
    };
  }

  private normalizeStr(value: unknown): string | undefined {
    if (value == null) return undefined;
    const s = String(value).trim();
    return s.length > 0 ? s : undefined;
  }

  private splitList(value: unknown): string[] {
    const s = this.normalizeStr(value);
    if (!s) return [];
    return s
      .split(/[;,]/)
      .map((v) => v.trim())
      .filter(Boolean);
  }

  private handleUniqueViolation(err: unknown): void {
    if (
      err instanceof Prisma.PrismaClientKnownRequestError &&
      err.code === 'P2002'
    ) {
      const target = (err.meta?.target as string[] | undefined)?.join(', ');
      throw new ConflictException(
        target?.includes('word')
          ? 'Từ này đã tồn tại trong topic'
          : `Giá trị trùng lặp: ${target ?? 'unknown'}`,
      );
    }
  }
}
