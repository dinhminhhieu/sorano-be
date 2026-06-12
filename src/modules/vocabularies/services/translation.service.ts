import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { GoogleGenAI, Type } from '@google/genai';

const BATCH_SIZE = 30; // số định nghĩa mỗi prompt
const MAX_RETRIES = 2;

export interface TranslationInput {
  /** ID nội bộ để map kết quả về (vd definition.id) */
  id: string;
  word: string;
  partOfSpeech: string;
  definition: string;
  example: string | null;
}

export interface TranslationOutput {
  id: string;
  definitionTranslation: string;
  example: string;
  exampleTranslation: string;
}

@Injectable()
export class TranslationService {
  private readonly logger = new Logger(TranslationService.name);
  private readonly client: GoogleGenAI;
  private readonly model: string;

  constructor(private readonly config: ConfigService) {
    this.client = new GoogleGenAI({
      apiKey: this.config.get<string>('GEMINI_API_KEY')!,
    });
    this.model = this.config.get<string>('GEMINI_MODEL') ?? 'gemini-2.5-flash';
  }

  /**
   * Translate batch sang tiếng Việt. Nếu `example` null → AI tự sinh example.
   * Trả về cùng số phần tử input; mỗi phần tử có translation đầy đủ.
   * Phần tử nào lỗi (Gemini không trả) → KHÔNG có trong output (caller dedupe theo id).
   */
  async translateBatch(
    items: TranslationInput[],
  ): Promise<TranslationOutput[]> {
    if (items.length === 0) return [];

    const results: TranslationOutput[] = [];
    for (let i = 0; i < items.length; i += BATCH_SIZE) {
      const chunk = items.slice(i, i + BATCH_SIZE);
      const batchResult = await this.callGeminiWithRetry(chunk);
      results.push(...batchResult);
    }
    return results;
  }

  private async callGeminiWithRetry(
    items: TranslationInput[],
  ): Promise<TranslationOutput[]> {
    let lastErr: unknown;
    for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
      try {
        return await this.callGemini(items);
      } catch (err) {
        lastErr = err;
        const code = (err as { status?: number }).status;
        const isRetryable = code === 429 || code === 503 || code === 500;
        if (!isRetryable || attempt === MAX_RETRIES) break;
        // Exponential backoff: 1s, 3s
        const delay = Math.pow(3, attempt) * 1000;
        this.logger.warn(
          `Gemini call lỗi (${code}), retry sau ${delay}ms (lần ${attempt + 1})`,
        );
        await new Promise((r) => setTimeout(r, delay));
      }
    }
    this.logger.error('Gemini batch failed sau khi retry', lastErr);
    throw lastErr;
  }

  private async callGemini(
    items: TranslationInput[],
  ): Promise<TranslationOutput[]> {
    const inputJson = JSON.stringify(items, null, 2);

    const prompt = `Bạn là chuyên gia dịch tiếng Anh sang tiếng Việt cho ứng dụng học từ vựng.

Với mỗi item dưới đây (định nghĩa tiếng Anh của 1 từ):
1. Dịch \`definition\` sang tiếng Việt tự nhiên, ngắn gọn (≤ 25 từ).
2. Nếu \`example\` có giá trị (không phải null), dịch sang tiếng Việt.
3. Nếu \`example\` là null hoặc trống, TỰ SINH 1 câu ví dụ tiếng Anh tự nhiên dùng từ "{word}" đúng nghĩa và partOfSpeech, sau đó dịch sang tiếng Việt.

Trả về JSON array CÙNG THỨ TỰ INPUT, mỗi phần tử có:
- id (giữ nguyên)
- definitionTranslation (string)
- example (string — câu tiếng Anh, do bạn sinh hoặc copy từ input)
- exampleTranslation (string — bản dịch tiếng Việt)

Items:
${inputJson}`;

    const response = await this.client.models.generateContent({
      model: this.model,
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              definitionTranslation: { type: Type.STRING },
              example: { type: Type.STRING },
              exampleTranslation: { type: Type.STRING },
            },
            required: [
              'id',
              'definitionTranslation',
              'example',
              'exampleTranslation',
            ],
          },
        },
      },
    });

    const text = response.text;
    if (!text) {
      throw new Error('Gemini trả về rỗng');
    }

    let parsed: TranslationOutput[];
    try {
      parsed = JSON.parse(text) as TranslationOutput[];
    } catch (err) {
      throw new Error(
        `Gemini trả JSON không hợp lệ: ${(err as Error).message}`,
      );
    }

    if (!Array.isArray(parsed)) {
      throw new Error('Gemini trả về không phải array');
    }
    return parsed;
  }
}
