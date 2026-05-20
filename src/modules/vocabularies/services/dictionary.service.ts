import { Injectable, Logger } from '@nestjs/common';
import { PartOfSpeech } from '@prisma/client';

const DICTIONARY_API = 'https://api.dictionaryapi.dev/api/v2/entries/en';
const MAX_MEANINGS = 3;
const MAX_DEFINITIONS = 3;
const MAX_SYN_ANT = 10;
const HTTP_TIMEOUT_MS = 8000;

// Map text từ Dictionary API → enum Prisma
const POS_MAP: Record<string, PartOfSpeech> = {
  noun: PartOfSpeech.noun,
  verb: PartOfSpeech.verb,
  adjective: PartOfSpeech.adjective,
  adverb: PartOfSpeech.adverb,
  pronoun: PartOfSpeech.pronoun,
  preposition: PartOfSpeech.preposition,
  conjunction: PartOfSpeech.conjunction,
  interjection: PartOfSpeech.interjection,
  exclamation: PartOfSpeech.interjection,
  determiner: PartOfSpeech.determiner,
  article: PartOfSpeech.article,
  numeral: PartOfSpeech.numeral,
  number: PartOfSpeech.numeral,
  'phrasal verb': PartOfSpeech.phrasal_verb,
  phrasal_verb: PartOfSpeech.phrasal_verb,
  idiom: PartOfSpeech.idiom,
  phrase: PartOfSpeech.phrase,
};

interface DictionaryDefinition {
  definition?: string;
  example?: string;
  synonyms?: string[];
  antonyms?: string[];
}

interface DictionaryMeaning {
  partOfSpeech?: string;
  definitions?: DictionaryDefinition[];
  synonyms?: string[];
  antonyms?: string[];
}

interface DictionaryEntry {
  word?: string;
  phonetic?: string;
  phonetics?: Array<{ text?: string; audio?: string }>;
  meanings?: DictionaryMeaning[];
}

export interface EnrichedDefinition {
  definition: string;
  example: string | null;
}

export interface EnrichedMeaning {
  partOfSpeech: PartOfSpeech;
  synonyms: string[];
  antonyms: string[];
  definitions: EnrichedDefinition[];
}

export interface EnrichedWord {
  word: string;
  phonetic: string | null;
  audioUrlUs: string | null;
  audioUrlUk: string | null;
  audioUrlAu: string | null;
  meanings: EnrichedMeaning[];
}

@Injectable()
export class DictionaryService {
  private readonly logger = new Logger(DictionaryService.name);

  /**
   * Fetch + merge entries từ dictionaryapi.dev cho 1 word.
   * Trả về null nếu 404 hoặc không có meanings nào hợp lệ.
   */
  async fetchWord(word: string): Promise<EnrichedWord | null> {
    const url = `${DICTIONARY_API}/${encodeURIComponent(word)}`;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), HTTP_TIMEOUT_MS);

    let entries: DictionaryEntry[];
    try {
      const res = await fetch(url, { signal: controller.signal });
      if (res.status === 404) return null;
      if (!res.ok) {
        throw new Error(`Dictionary API trả về ${res.status}`);
      }
      entries = (await res.json()) as DictionaryEntry[];
    } catch (err) {
      if ((err as Error).name === 'AbortError') {
        throw new Error('Dictionary API timeout');
      }
      throw err;
    } finally {
      clearTimeout(timer);
    }

    if (!Array.isArray(entries) || entries.length === 0) return null;
    return this.mergeEntries(word, entries);
  }

  /**
   * Merge nhiều entries thành 1 EnrichedWord:
   * - Phonetic: text đầu tiên có giá trị
   * - Audio US/UK/AU: match theo suffix URL
   * - Meanings: group by partOfSpeech, dedupe definitions theo text, cap 3/3
   */
  private mergeEntries(
    word: string,
    entries: DictionaryEntry[],
  ): EnrichedWord | null {
    // 1. Lọc entry hợp lệ (có phonetic hoặc meanings)
    const valid = entries.filter(
      (e) =>
        e &&
        ((e.phonetic && e.phonetic.trim()) ||
          (Array.isArray(e.phonetics) && e.phonetics.length > 0) ||
          (Array.isArray(e.meanings) && e.meanings.length > 0)),
    );
    if (valid.length === 0) return null;

    // 2. Phonetic text
    let phonetic: string | null = null;
    for (const e of valid) {
      if (e.phonetic && e.phonetic.trim()) {
        phonetic = e.phonetic.trim();
        break;
      }
      const fromArr = e.phonetics?.find((p) => p.text && p.text.trim())?.text;
      if (fromArr) {
        phonetic = fromArr.trim();
        break;
      }
    }

    // 3. Audio URLs — pick theo suffix
    const audios = valid
      .flatMap((e) => e.phonetics ?? [])
      .map((p) => p.audio)
      .filter((u): u is string => !!u && u.length > 0);

    const audioUrlUs =
      audios.find((u) => /-us\.\w+$/i.test(u)) ??
      audios.find((u) => !/-uk\.\w+$/i.test(u) && !/-au\.\w+$/i.test(u)) ??
      audios[0] ??
      null;
    const audioUrlUk = audios.find((u) => /-uk\.\w+$/i.test(u)) ?? null;
    const audioUrlAu = audios.find((u) => /-au\.\w+$/i.test(u)) ?? null;

    // 4. Group meanings theo partOfSpeech
    const grouped = new Map<
      PartOfSpeech,
      {
        synonyms: Set<string>;
        antonyms: Set<string>;
        defs: EnrichedDefinition[];
      }
    >();

    for (const entry of valid) {
      for (const m of entry.meanings ?? []) {
        const posKey = m.partOfSpeech?.toLowerCase().trim();
        if (!posKey) continue;
        const pos = POS_MAP[posKey];
        if (!pos) {
          this.logger.debug(
            `Unknown partOfSpeech "${posKey}" cho từ "${word}"`,
          );
          continue;
        }

        let slot = grouped.get(pos);
        if (!slot) {
          slot = { synonyms: new Set(), antonyms: new Set(), defs: [] };
          grouped.set(pos, slot);
        }

        for (const s of m.synonyms ?? []) {
          if (s?.trim()) slot.synonyms.add(s.trim());
        }
        for (const a of m.antonyms ?? []) {
          if (a?.trim()) slot.antonyms.add(a.trim());
        }

        for (const d of m.definitions ?? []) {
          const def = d.definition?.trim();
          if (!def) continue;
          // dedupe case-insensitive
          if (
            slot.defs.some(
              (x) => x.definition.toLowerCase() === def.toLowerCase(),
            )
          ) {
            continue;
          }
          // Pull thêm syn/ant ở cấp definition vào meaning
          for (const s of d.synonyms ?? []) {
            if (s?.trim()) slot.synonyms.add(s.trim());
          }
          for (const a of d.antonyms ?? []) {
            if (a?.trim()) slot.antonyms.add(a.trim());
          }
          slot.defs.push({
            definition: def,
            example: d.example?.trim() || null,
          });
        }
      }
    }

    if (grouped.size === 0) return null;

    // 5. Cap meanings và definitions
    const meanings: EnrichedMeaning[] = [...grouped.entries()]
      .slice(0, MAX_MEANINGS)
      .map(([pos, slot]) => ({
        partOfSpeech: pos,
        synonyms: [...slot.synonyms].slice(0, MAX_SYN_ANT),
        antonyms: [...slot.antonyms].slice(0, MAX_SYN_ANT),
        definitions: slot.defs.slice(0, MAX_DEFINITIONS),
      }));

    return {
      word: word.toLowerCase(),
      phonetic,
      audioUrlUs,
      audioUrlUk,
      audioUrlAu,
      meanings,
    };
  }
}
