# Vocabularies Module Specification (Sorano Backend)

Module quản lý từ vựng với cấu trúc lồng `Vocabulary → Meanings → Definitions` và import Excel hàng loạt. AI Assistant đọc file này thay vì scan code.

## 1. Tổng quan Kiến trúc

- **Loại module:** Case 2 (Client read + Admin CRUD + Excel import, chung 1 Service).
- **Phụ thuộc:** `PrismaService`.
- **Bảng DB chính:** `Vocabulary`, `Meaning`, `Definition`, `Topic` (FK).
- **External services:** Không (Excel parse local bằng `xlsx`).

## 2. Database Schema

```prisma
model Vocabulary {
  id          String    @id @default(uuid())
  word        String
  translation String?
  phonetic    String?
  imageUrl    String?
  audioUrlUs  String?
  audioUrlUk  String?
  audioUrlAu  String?
  cefrLevel   String?   // A1..C2 — denormalize cho query nhanh
  status      Boolean   @default(true)
  isDeleted   Boolean   @default(false)
  topicId     String
  topic       Topic     @relation(...)
  meanings    Meaning[]

  @@unique([topicId, word])
}

model Meaning {
  id           String       @id @default(uuid())
  vocabularyId String
  partOfSpeech PartOfSpeech // enum: noun/verb/adjective/...
  synonyms     String[]     @default([])
  antonyms     String[]     @default([])
  order        Int          @default(0)
  definitions  Definition[]
}

model Definition {
  id                 String   @id @default(uuid())
  meaningId          String
  definition         String
  translation        String?
  example            String?
  exampleTranslation String?
  exampleAudioUrl    String?
  order              Int      @default(0)
}
```

Nghiệp vụ:
- `(topicId, word)` **unique** — service map P2002 → 409.
- Sort mặc định `[cefrLevel asc, word asc]` — beginner level lên trước, alphabetical trong cùng level.
- Soft delete ở cả 3 bảng. Detail query filter `isDeleted: false` ở mọi tầng.

## 3. Quy trình các luồng nghiệp vụ

### 3.1. List vocab (client) — `GET /api/v1/vocabularies`

- **Auth:** JwtAuthGuard.
- **Query:** `page` (1), `limit` (20), `topicId?`, `cefrLevel?`, `search?`.
- **Bước 1:** Where `status=true && isDeleted=false` + filters. `search` insensitive contains trên `word` hoặc `translation`.
- **Bước 2:** `findMany` + `count` parallel, sort `[cefrLevel asc, word asc]`.
- **Output:** `{ items, total, page, limit }`. KHÔNG include meanings (lightweight).

### 3.2. Detail (client) — `GET /api/v1/vocabularies/:id`

- **Auth:** JwtAuthGuard.
- **Bước 1:** `findUnique` + include `meanings.definitions` (lọc `isDeleted=false`, sort `order asc`).
- **Bước 2:** Null hoặc soft-deleted → 404.
- **Output:** `VocabularyDto` đầy đủ meanings + definitions.

### 3.3. List vocab (admin) — `GET /api/v1/admin/vocabularies`

- **Auth:** `@Roles(Role.ADMIN)`.
- **Query:** giống 3.1.
- Khác 3.1: KHÔNG filter `status` và `isDeleted` (admin xem tất).

### 3.4. Detail (admin) — `GET /api/v1/admin/vocabularies/:id`

Chung handler `findById` với 3.2.

### 3.5. Create — `POST /api/v1/admin/vocabularies`

- **Auth:** `@Roles(Role.ADMIN)`.
- **Input:** `CreateVocabularyDto` — nested với `meanings[]`, mỗi `meaning` có `definitions[]`.
- **Bước 1:** `ensureTopicExists(topicId)` — 400 nếu topic không tồn tại.
- **Bước 2:** `prisma.vocabulary.create` với nested `meanings.create.definitions.create`. Tất cả trong 1 transaction tự động của Prisma.
- **Bước 3:** Map P2002 → 409 ("Từ này đã tồn tại trong topic").
- **Output:** Vocabulary đầy đủ meanings + definitions.

### 3.6. Update — `PATCH /api/v1/admin/vocabularies/:id`

- **Auth:** `@Roles(Role.ADMIN)`.
- **Input:** `UpdateVocabularyDto` = `PartialType(OmitType(CreateVocabularyDto, ['meanings']))`. Chỉ sửa field cấp Vocabulary, KHÔNG sửa nested meanings ở đây (tránh request lớn vô tình thay thế cấu trúc).
- **Bước 1:** `findById` để xác minh tồn tại.
- **Bước 2:** Nếu đổi `topicId` → `ensureTopicExists`.
- **Bước 3:** `prisma.vocabulary.update`. Bắt P2002.
- **Output:** Vocabulary đã cập nhật.

### 3.7. Soft delete — `DELETE /api/v1/admin/vocabularies/:id`

- **Auth:** `@Roles(Role.ADMIN)`.
- **Bước 1:** Set `isDeleted=true, deletedAt=now(), status=false`.
- **Output:** Vocabulary đã đánh dấu xoá.

### 3.8. Import Excel — `POST /api/v1/admin/vocabularies/import`

- **Auth:** `@Roles(Role.ADMIN)`.
- **Content-Type:** `multipart/form-data`.
- **Input:** `file` (xlsx, ≤ 10MB) — `ImportVocabulariesDto`.
- **Cột Excel** (sheet đầu tiên, dòng 1 là header):
  - **Bắt buộc:** `word`, `topicSlug`, `partOfSpeech`, `definition`.
  - **Tuỳ chọn:** `translation`, `phonetic`, `cefrLevel` (A1..C2), `definitionTranslation`, `example`, `exampleTranslation`, `synonyms` (phân cách `;` hoặc `,`), `antonyms`, `imageUrl`, `audioUrlUs`, `audioUrlUk`, `audioUrlAu`.
- **Bước 1:** `XLSX.read(file.buffer)` → `sheet_to_json` với `defval: null`.
- **Bước 2:** Preload tất cả topic theo `topicSlug` set → Map<slug, id> (tránh N query).
- **Bước 3:** Loop từng row:
  - `parseRow` validate field bắt buộc, ánh xạ `topicSlug → topicId`, validate `partOfSpeech` thuộc enum Prisma.
  - `prisma.vocabulary.create` với 1 meaning + 1 definition.
  - Bắt error → push vào `errors[]` với `row` (= index + 2 vì dòng 1 là header).
- **Output:** `ImportResultDto`: `{ totalRows, created, skipped, errors[] }`.
- **Lưu ý:**
  - Mỗi row = 1 vocab + 1 meaning + 1 definition. Nếu cần 1 vocab nhiều meanings → dùng API `POST /admin/vocabularies` với nested DTO.
  - Trùng `(topicId, word)` → skip row đó với message "Vocab ... đã tồn tại trong topic". Endpoint KHÔNG upsert tự động — tránh ghi đè dữ liệu cũ.

### 3.9. Import lite + Dictionary enrichment — `POST /api/v1/admin/vocabularies/import-from-words`

- **Auth:** `@Roles(Role.ADMIN)`.
- **Content-Type:** `multipart/form-data`.
- **Input:** `file` (xlsx, ≤ 5MB, ≤ 100 từ) — `ImportFromWordsDto`.
- **Cột Excel:**
  - **Bắt buộc:** `word`, `topicSlug`.
  - **Tuỳ chọn:** `cefrLevel` (A1..C2), `translation`.
- **Bước 1:** Parse Excel, validate row count ≤ 100.
- **Bước 2:** Preload topics theo `topicSlug`.
- **Bước 3:** Concurrent batch 5 từ → mỗi từ:
  - Validate topic + check duplicate `(topicId, word)` trong DB → skip + error nếu trùng.
  - Fetch `DictionaryService.fetchWord(word)`:
    - 404 hoặc không có meanings → skip + error.
    - Merge tất cả entries: phonetic (text đầu), audio (match suffix `-us/-uk/-au.mp3`), group meanings theo `partOfSpeech`, dedupe definitions text-insensitive.
    - Cap 3 meanings, 3 definitions/meaning, 10 syn/ant.
  - `prisma.vocabulary.create` với meanings/definitions. `translation` lấy từ Excel; `definitionTranslation/exampleTranslation` để **null**.
- **Output:** `ImportFromWordsResultDto`: `{ totalWords, imported, skipped, errors[], items[] }`. `items` là vocab vừa tạo kèm meanings + definitions để FE show popup.
- **Lưu ý:** Không tạo vocab nếu dictionary 404 (giữ DB sạch). Editor có thể tự `POST /admin/vocabularies` với nested DTO nếu muốn từ không có trên dictionary.

### 3.10. Translate batch (Gemini) — `POST /api/v1/admin/vocabularies/translate-batch`

- **Auth:** `@Roles(Role.ADMIN)`.
- **Input:** `TranslateBatchDto` — `{ vocabularyIds: string[] }`, 1-100 IDs.
- **Bước 1:** Load vocabs + meanings + definitions theo IDs (lọc `isDeleted=false`).
- **Bước 2:** Gom mọi definition thành `TranslationInput[]` (id, word, partOfSpeech, definition, example).
- **Bước 3:** `TranslationService.translateBatch` — chia chunk 30 items/prompt, gọi Gemini với `responseSchema` (JSON mode). Retry 429/503 với backoff 1s/3s.
- **Bước 4:** Map output theo id → `prisma.$transaction` update từng `Definition`: `translation`, `example`, `exampleTranslation`.
- **Bước 5:** Re-fetch vocabs để trả về snapshot mới.
- **Output:** `TranslateBatchResultDto`: `{ translated, failed, items[] }`.
- **Behavior:**
  - **Overwrite:** ghi đè translation đã có. Nếu admin sửa tay rồi gọi lại → mất chỉnh sửa.
  - **Auto-generate example:** prompt yêu cầu Gemini SINH example nếu `example=null`. Sau call mọi definition đều có example + exampleTranslation.
  - Idempotent: rerun cùng IDs an toàn (chỉ thay đổi translation).

## 4. Bảo mật & Authorization

- Toàn bộ controller cần `@ApiBearerAuth()` + JwtAuthGuard global.
- `VocabulariesAdminController` thêm `@Roles(Role.ADMIN)`.
- Không endpoint `@Public()`.

## 5. DTOs và Validation

| DTO | Endpoint | Field & rule chính |
| --- | --- | --- |
| `CreateVocabularyDto` | 3.5 | `topicId` UUID; `word` max 100, auto lowercase + trim; `cefrLevel` regex A1..C2; `meanings?` nested array |
| `CreateMeaningDto` | 3.5 | `partOfSpeech` enum PartOfSpeech; `synonyms/antonyms` ≤ 20 phần tử; `definitions` array (≥ 1) |
| `CreateDefinitionDto` | 3.5 | `definition` max 500; `translation/example/...` max 500 |
| `UpdateVocabularyDto` | 3.6 | `PartialType(OmitType(CreateVocabularyDto, ['meanings']))` |
| `ImportVocabulariesDto` | 3.8 | `file` binary, max 10MB, MIME chứa `xlsx/xls/spreadsheetml/ms-excel` |
| `ImportFromWordsDto` | 3.9 | `file` binary, max 5MB, ≤ 100 từ |
| `TranslateBatchDto` | 3.10 | `vocabularyIds` UUID[] (1..100) |
| `VocabularyDto` | response | Khớp Prisma + `meanings?: MeaningDto[]` |
| `ImportResultDto` | response 3.8 | `totalRows`, `created`, `skipped`, `errors[]` |
| `ImportFromWordsResultDto` | response 3.9 | `totalWords`, `imported`, `skipped`, `errors[]`, `items[]` |
| `TranslateBatchResultDto` | response 3.10 | `translated`, `failed`, `items[]` |

## 6. Môi trường (.env)

| Var | Mục đích | Default |
| --- | --- | --- |
| `GEMINI_API_KEY` | API key Gemini (lấy từ aistudio.google.com) | — (bắt buộc) |
| `GEMINI_MODEL` | Model dùng | `gemini-2.5-flash` |

Module cũng phụ thuộc Dictionary API `api.dictionaryapi.dev` — không cần auth, public free. Nếu endpoint down, `POST /import-from-words` sẽ fail toàn bộ rows.

---
*Ghi chú cho AI hỗ trợ sau này:*
- Bcrypt-style: KHÔNG dùng `prisma.vocabulary.delete()` — Vocabulary đang được FK từ `UserVocabulary`, `FlashcardCard` với `onDelete: Cascade`, hard-delete sẽ xoá hết tiến độ SRS của user. Luôn soft delete.
- Khi thêm endpoint sửa nested meanings/definitions trong tương lai, cân nhắc 2 đường:
  1. CRUD riêng (`POST/PATCH/DELETE /admin/vocabularies/:id/meanings`) — minh bạch nhưng nhiều endpoint.
  2. Replace toàn bộ trong PATCH — đơn giản nhưng dễ mất dữ liệu nếu client gửi thiếu.
- Excel parser hiện chỉ đọc sheet đầu tiên. Nếu user gửi file đa sheet, các sheet còn lại bị bỏ qua — chưa cảnh báo. Cân nhắc thêm validation.
