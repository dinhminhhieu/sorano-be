import {
  PrismaClient,
  Prisma,
  SettingDataType,
  SectionResultType,
  OverallAggregationMethod,
  RubricAggregationMethod,
  ApplicableSkill,
} from '@prisma/client';

const prisma = new PrismaClient();

// Giá trị canonical thay cho các enum/int cũ. slug = lowercase enum (để Excel import map theo slug).
const skills = [
  { slug: 'listening', name: 'Nghe', order: 1 },
  { slug: 'speaking', name: 'Nói', order: 2 },
  { slug: 'reading', name: 'Đọc', order: 3 },
  { slug: 'writing', name: 'Viết', order: 4 },
  { slug: 'vocabulary', name: 'Từ vựng', order: 5 },
  { slug: 'grammar', name: 'Ngữ pháp', order: 6 },
  { slug: 'pronunciation', name: 'Phát âm', order: 7 },
  { slug: 'mixed', name: 'Tổng hợp', order: 8 },
];

const lessonTypes = [
  { slug: 'video', name: 'Video', order: 1 },
  { slug: 'audio', name: 'Audio', order: 2 },
  { slug: 'reading', name: 'Đọc', order: 3 },
  { slug: 'vocabulary', name: 'Từ vựng', order: 4 },
  { slug: 'grammar', name: 'Ngữ pháp', order: 5 },
  { slug: 'exercise', name: 'Bài tập', order: 6 },
  { slug: 'quiz', name: 'Quiz', order: 7 },
  { slug: 'speaking', name: 'Nói', order: 8 },
  { slug: 'writing', name: 'Viết', order: 9 },
  { slug: 'conversation', name: 'Hội thoại', order: 10 },
  { slug: 'flashcard', name: 'Flashcard', order: 11 },
];

const difficulties = [
  { value: 1, slug: 'rat-de', name: 'Rất dễ', order: 1 },
  { value: 2, slug: 'de', name: 'Dễ', order: 2 },
  { value: 3, slug: 'trung-binh', name: 'Trung bình', order: 3 },
  { value: 4, slug: 'kho', name: 'Khó', order: 4 },
  { value: 5, slug: 'rat-kho', name: 'Rất khó', order: 5 },
];

// ============================================================================
// SYSTEM SETTINGS — config động (public cho app qua GET /system-settings/public)
// ============================================================================
const systemSettings = [
  {
    key: 'app_name',
    value: 'Sorano',
    dataType: SettingDataType.STRING,
    category: 'general',
    isPublic: true,
    description: 'Tên ứng dụng',
  },
  {
    key: 'app_description',
    value:
      'Học tiếng Anh mỗi ngày — bài học, từ vựng và luyện thi trong một app.',
    dataType: SettingDataType.STRING,
    category: 'general',
    isPublic: true,
    description: 'Mô tả ngắn về ứng dụng',
  },
  {
    key: 'primary_color',
    value: '#2563EB',
    dataType: SettingDataType.COLOR,
    category: 'ui',
    isPublic: true,
    description: 'Màu chủ đạo (hex)',
  },
  {
    key: 'app_logo',
    value: '',
    dataType: SettingDataType.IMAGE,
    category: 'general',
    isPublic: true,
    description: 'Logo ứng dụng (URL ảnh)',
  },
  {
    key: 'support_email',
    value: 'support@sorano.app',
    dataType: SettingDataType.STRING,
    category: 'general',
    isPublic: true,
    description: 'Email hỗ trợ',
  },
];

// ============================================================================
// GRADING — dữ liệu mẫu cho cụm "Quản lý chấm điểm".
// id semantic 'seed-*' để upsert idempotent (chạy seed nhiều lần không nhân bản).
// ============================================================================

// 1) BẢNG QUY ĐỔI ĐIỂM (QL Rule đổi điểm): raw (số câu đúng) → scaled/band/CEFR theo từng section.
const conversionTables = [
  {
    id: 'seed-sct-ielts-reading',
    name: 'IELTS Reading (Academic)',
    description: 'Quy đổi số câu đúng (0–40) → band 0–9.',
    resultType: SectionResultType.BAND,
    skillSlug: 'reading',
    rules: [
      { rawMin: 39, rawMax: 40, resultValue: '9.0' },
      { rawMin: 37, rawMax: 38, resultValue: '8.5' },
      { rawMin: 35, rawMax: 36, resultValue: '8.0' },
      { rawMin: 33, rawMax: 34, resultValue: '7.5' },
      { rawMin: 30, rawMax: 32, resultValue: '7.0' },
      { rawMin: 27, rawMax: 29, resultValue: '6.5' },
      { rawMin: 23, rawMax: 26, resultValue: '6.0' },
      { rawMin: 19, rawMax: 22, resultValue: '5.5' },
      { rawMin: 15, rawMax: 18, resultValue: '5.0' },
      { rawMin: 13, rawMax: 14, resultValue: '4.5' },
      { rawMin: 10, rawMax: 12, resultValue: '4.0' },
      { rawMin: 0, rawMax: 9, resultValue: '3.5' },
    ],
  },
  {
    id: 'seed-sct-placement-cefr',
    name: 'Placement Test (CEFR A1–C2)',
    description: 'Quy đổi tổng điểm bài test đầu vào (0–100) → trình độ CEFR.',
    resultType: SectionResultType.CEFR_LEVEL,
    skillSlug: 'mixed',
    rules: [
      { rawMin: 0, rawMax: 20, resultValue: 'A1' },
      { rawMin: 21, rawMax: 35, resultValue: 'A2' },
      { rawMin: 36, rawMax: 50, resultValue: 'B1' },
      { rawMin: 51, rawMax: 65, resultValue: 'B2' },
      { rawMin: 66, rawMax: 80, resultValue: 'C1' },
      { rawMin: 81, rawMax: 100, resultValue: 'C2' },
    ],
  },
  {
    id: 'seed-sct-toeic-listening',
    name: 'TOEIC Listening (raw → scaled)',
    description: 'Quy đổi số câu đúng (0–100) → điểm scaled 5–495 (coarse).',
    resultType: SectionResultType.NUMBER,
    skillSlug: 'listening',
    rules: [
      { rawMin: 96, rawMax: 100, resultValue: '495' },
      { rawMin: 86, rawMax: 95, resultValue: '450' },
      { rawMin: 76, rawMax: 85, resultValue: '400' },
      { rawMin: 66, rawMax: 75, resultValue: '350' },
      { rawMin: 56, rawMax: 65, resultValue: '300' },
      { rawMin: 46, rawMax: 55, resultValue: '250' },
      { rawMin: 36, rawMax: 45, resultValue: '200' },
      { rawMin: 26, rawMax: 35, resultValue: '150' },
      { rawMin: 16, rawMax: 25, resultValue: '100' },
      { rawMin: 0, rawMax: 15, resultValue: '50' },
    ],
  },
];

// 2) QUY TẮC GỘP ĐIỂM (QL Rule gộp điểm): gộp điểm các section → điểm tổng của 1 Test.
const aggregationRules = [
  {
    id: 'seed-agg-ielts-overall',
    name: 'IELTS Overall Band',
    description: 'Trung bình 4 section, làm tròn về 0.5 gần nhất.',
    method: OverallAggregationMethod.AVG_ROUND_IELTS,
    config: null as Prisma.InputJsonValue | null,
  },
  {
    id: 'seed-agg-toeic-total',
    name: 'TOEIC Total Score',
    description: 'Cộng điểm Listening + Reading (mỗi phần 5–495).',
    method: OverallAggregationMethod.SUM,
    config: null,
  },
  {
    id: 'seed-agg-placement-cefr',
    name: 'Placement → CEFR',
    description: 'Quy đổi tổng điểm thô → CEFR theo ngưỡng.',
    method: OverallAggregationMethod.CEFR_FROM_RAW,
    config: {
      thresholds: [
        { minRaw: 0, levelCefr: 'A1' },
        { minRaw: 21, levelCefr: 'A2' },
        { minRaw: 36, levelCefr: 'B1' },
        { minRaw: 51, levelCefr: 'B2' },
        { minRaw: 66, levelCefr: 'C1' },
        { minRaw: 81, levelCefr: 'C2' },
      ],
    } as Prisma.InputJsonValue,
  },
  {
    id: 'seed-agg-best-section',
    name: 'Best Section',
    description: 'Lấy điểm section cao nhất làm điểm tổng.',
    method: OverallAggregationMethod.MAX,
    config: null,
  },
];

// 3) RUBRIC CHẤM (QL Rubric chấm): rubric → version (snapshot) → các tiêu chí.
const PUBLISHED_AT = new Date('2026-01-01T00:00:00.000Z'); // cố định để seed idempotent

const rubrics = [
  {
    id: 'seed-rubric-ielts-writing',
    name: 'IELTS Writing Task 2',
    description: 'Chấm bài luận IELTS Writing Task 2 theo 4 band descriptors.',
    applicableSkill: ApplicableSkill.WRITING,
    version: {
      id: 'seed-rv-ielts-writing-1',
      version: 1,
      aggregationMethod: RubricAggregationMethod.AVG,
      isPublished: true,
      changeLog:
        'Phiên bản khởi tạo theo band descriptors chính thức của IELTS.',
      criteria: [
        {
          id: 'seed-rc-iw-task',
          code: 'TASK_RESPONSE',
          name: 'Task Response',
          description: 'Mức độ trả lời đúng và đầy đủ yêu cầu đề bài.',
        },
        {
          id: 'seed-rc-iw-coherence',
          code: 'COHERENCE_COHESION',
          name: 'Coherence and Cohesion',
          description: 'Tính mạch lạc, liên kết ý và bố cục đoạn.',
        },
        {
          id: 'seed-rc-iw-lexical',
          code: 'LEXICAL_RESOURCE',
          name: 'Lexical Resource',
          description: 'Vốn từ vựng: độ chính xác, đa dạng và phù hợp.',
        },
        {
          id: 'seed-rc-iw-grammar',
          code: 'GRAMMATICAL_RANGE_ACCURACY',
          name: 'Grammatical Range and Accuracy',
          description: 'Độ đa dạng và chính xác của cấu trúc ngữ pháp.',
        },
      ],
    },
  },
  {
    id: 'seed-rubric-ielts-speaking',
    name: 'IELTS Speaking',
    description: 'Chấm phần thi nói IELTS theo 4 tiêu chí chính thức.',
    applicableSkill: ApplicableSkill.SPEAKING,
    version: {
      id: 'seed-rv-ielts-speaking-1',
      version: 1,
      aggregationMethod: RubricAggregationMethod.AVG,
      isPublished: true,
      changeLog: 'Phiên bản khởi tạo theo band descriptors IELTS Speaking.',
      criteria: [
        {
          id: 'seed-rc-is-fluency',
          code: 'FLUENCY_COHERENCE',
          name: 'Fluency and Coherence',
          description: 'Độ trôi chảy, tốc độ nói và tính mạch lạc.',
        },
        {
          id: 'seed-rc-is-lexical',
          code: 'LEXICAL_RESOURCE',
          name: 'Lexical Resource',
          description: 'Vốn từ vựng khi nói.',
        },
        {
          id: 'seed-rc-is-grammar',
          code: 'GRAMMATICAL_RANGE_ACCURACY',
          name: 'Grammatical Range and Accuracy',
          description: 'Độ đa dạng và chính xác ngữ pháp khi nói.',
        },
        {
          id: 'seed-rc-is-pronunciation',
          code: 'PRONUNCIATION',
          name: 'Pronunciation',
          description: 'Phát âm, trọng âm và ngữ điệu.',
        },
      ],
    },
  },
  {
    // Ví dụ WEIGHTED_AVG: mỗi tiêu chí có trọng số (weight) khác nhau, thang 0–10.
    id: 'seed-rubric-essay-weighted',
    name: 'General Essay (Weighted)',
    description:
      'Rubric chấm luận tổng quát theo trọng số — minh hoạ WEIGHTED_AVG.',
    applicableSkill: ApplicableSkill.WRITING,
    version: {
      id: 'seed-rv-essay-weighted-1',
      version: 1,
      aggregationMethod: RubricAggregationMethod.WEIGHTED_AVG,
      isPublished: true,
      changeLog: 'Phiên bản khởi tạo (thang 0–10, có trọng số).',
      criteria: [
        {
          id: 'seed-rc-ew-content',
          code: 'CONTENT',
          name: 'Nội dung & lập luận',
          description: 'Ý tưởng, dẫn chứng, sức thuyết phục.',
          maxScore: 10,
          step: 0.5,
          weight: 2.0,
        },
        {
          id: 'seed-rc-ew-organization',
          code: 'ORGANIZATION',
          name: 'Bố cục',
          description: 'Cấu trúc bài, mở–thân–kết, liên kết đoạn.',
          maxScore: 10,
          step: 0.5,
          weight: 1.0,
        },
        {
          id: 'seed-rc-ew-language',
          code: 'LANGUAGE',
          name: 'Ngôn ngữ',
          description: 'Từ vựng & ngữ pháp.',
          maxScore: 10,
          step: 0.5,
          weight: 1.0,
        },
      ],
    },
  },
];

// Bỏ qua P2002 (bản ghi đã tồn tại theo unique khác slug/value) để seed idempotent
// kể cả khi dữ liệu cũ trong DB lệch slug (vd skill "Tổng hợp" đang là slug `tong-hop`).
async function safeUpsert(label: string, fn: () => Promise<unknown>) {
  try {
    await fn();
  } catch (e) {
    if (
      e instanceof Prisma.PrismaClientKnownRequestError &&
      e.code === 'P2002'
    ) {
      console.warn(
        `  ⚠ skip ${label}: đã tồn tại (unique ${JSON.stringify(e.meta?.target)})`,
      );
      return;
    }
    throw e;
  }
}

async function seedBaseData() {
  for (const s of skills) {
    await safeUpsert(`skill ${s.slug}`, () =>
      prisma.skill.upsert({
        where: { slug: s.slug },
        update: { name: s.name, order: s.order },
        create: s,
      }),
    );
  }
  for (const t of lessonTypes) {
    await safeUpsert(`lessonType ${t.slug}`, () =>
      prisma.lessonType.upsert({
        where: { slug: t.slug },
        update: { name: t.name, order: t.order },
        create: t,
      }),
    );
  }
  for (const d of difficulties) {
    await safeUpsert(`difficulty ${d.slug}`, () =>
      prisma.difficulty.upsert({
        where: { value: d.value },
        update: { name: d.name, slug: d.slug, order: d.order },
        create: d,
      }),
    );
  }
}

async function seedSystemSettings() {
  for (const s of systemSettings) {
    await prisma.systemSetting.upsert({
      where: { key: s.key },
      update: {
        value: s.value,
        dataType: s.dataType,
        category: s.category,
        isPublic: s.isPublic,
        description: s.description,
      },
      create: {
        key: s.key,
        value: s.value,
        dataType: s.dataType,
        category: s.category,
        isPublic: s.isPublic,
        description: s.description,
      },
    });
  }
}

async function seedConversionTables() {
  const skillRows = await prisma.skill.findMany({
    select: { id: true, slug: true },
  });
  const skillIdBySlug = new Map(skillRows.map((s) => [s.slug, s.id]));

  for (const t of conversionTables) {
    const skillId = skillIdBySlug.get(t.skillSlug) ?? null;
    await prisma.sectionConversionTable.upsert({
      where: { id: t.id },
      update: {
        name: t.name,
        description: t.description,
        resultType: t.resultType,
        skillId,
      },
      create: {
        id: t.id,
        name: t.name,
        description: t.description,
        resultType: t.resultType,
        skillId,
      },
    });

    for (let i = 0; i < t.rules.length; i++) {
      const r = t.rules[i];
      const ruleId = `${t.id}-r${i}`;
      await prisma.sectionConversionRule.upsert({
        where: { id: ruleId },
        update: {
          rawMin: r.rawMin,
          rawMax: r.rawMax,
          resultValue: r.resultValue,
          order: i,
        },
        create: {
          id: ruleId,
          tableId: t.id,
          rawMin: r.rawMin,
          rawMax: r.rawMax,
          resultValue: r.resultValue,
          order: i,
        },
      });
    }
  }
}

async function seedAggregationRules() {
  for (const r of aggregationRules) {
    const base = {
      name: r.name,
      description: r.description,
      method: r.method,
      ...(r.config ? { config: r.config } : {}),
    };
    await prisma.overallAggregationRule.upsert({
      where: { id: r.id },
      update: base,
      create: { id: r.id, ...base },
    });
  }
}

async function seedRubrics() {
  for (const rb of rubrics) {
    await prisma.rubric.upsert({
      where: { id: rb.id },
      update: {
        name: rb.name,
        description: rb.description,
        applicableSkill: rb.applicableSkill,
      },
      create: {
        id: rb.id,
        name: rb.name,
        description: rb.description,
        applicableSkill: rb.applicableSkill,
      },
    });

    const v = rb.version;
    await prisma.rubricVersion.upsert({
      where: { id: v.id },
      update: {
        version: v.version,
        aggregationMethod: v.aggregationMethod,
        isPublished: v.isPublished,
        publishedAt: v.isPublished ? PUBLISHED_AT : null,
        changeLog: v.changeLog,
      },
      create: {
        id: v.id,
        rubricId: rb.id,
        version: v.version,
        aggregationMethod: v.aggregationMethod,
        isPublished: v.isPublished,
        publishedAt: v.isPublished ? PUBLISHED_AT : null,
        changeLog: v.changeLog,
      },
    });

    for (let i = 0; i < v.criteria.length; i++) {
      const c = v.criteria[i];
      const data = {
        code: c.code,
        name: c.name,
        description: c.description,
        minScore: 0,
        maxScore: 'maxScore' in c ? (c.maxScore as number) : 9,
        step: 'step' in c ? (c.step as number) : 0.5,
        weight: 'weight' in c ? (c.weight as number) : 1.0,
        order: i,
      };
      await prisma.rubricCriterion.upsert({
        where: { id: c.id },
        update: data,
        create: { id: c.id, versionId: v.id, ...data },
      });
    }
  }
}

// Tin tức mẫu (port từ mock cũ của mobile). id là UUID cố định để upsert
// idempotent + hợp lệ với ParseUUIDPipe của endpoint client `GET /news/:id`.
const newsImg = (seed: string) => `https://picsum.photos/seed/${seed}/800/450`;

const newsArticles = [
  {
    id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1',
    title: '5 mẹo ghi nhớ từ vựng tiếng Anh lâu hơn gấp 3 lần',
    summary:
      'Học từ vựng mãi không nhớ? Áp dụng 5 nguyên tắc khoa học dưới đây để ghi nhớ bền vững.',
    imageUrl: newsImg('sorano-vocab'),
    category: 'Từ vựng',
    author: 'Sorano Team',
    publishedAt: new Date('2026-07-06T08:00:00.000Z'),
    content:
      '<p>Ghi nhớ từ vựng hiệu quả không nằm ở việc học nhiều, mà ở việc học <strong>đúng cách</strong>. Dưới đây là 5 nguyên tắc đã được chứng minh:</p>' +
      '<h3>1. Lặp lại ngắt quãng (Spaced Repetition)</h3>' +
      '<p>Ôn lại từ đúng thời điểm sắp quên giúp bộ não củng cố trí nhớ dài hạn.</p>' +
      '<h3>2. Học theo ngữ cảnh</h3>' +
      '<p>Đặt từ vào câu ví dụ cụ thể thay vì học từ đơn lẻ.</p>' +
      '<ul><li>Liên kết từ với hình ảnh</li><li>Học theo cụm (collocations)</li><li>Dùng từ ngay trong ngày</li></ul>' +
      '<p>Kiên trì 15 phút mỗi ngày sẽ tạo khác biệt rõ rệt sau một tháng.</p>',
  },
  {
    id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa2',
    title: 'Lộ trình luyện thi IELTS 6.5 trong 3 tháng cho người mất gốc',
    summary:
      'Kế hoạch chi tiết theo tuần, tập trung vào 4 kỹ năng và chiến lược làm bài thông minh.',
    imageUrl: newsImg('sorano-ielts'),
    category: 'Luyện thi',
    author: 'Cô Linh Nguyễn',
    publishedAt: new Date('2026-07-04T02:30:00.000Z'),
    content:
      '<p>Đạt <strong>IELTS 6.5</strong> trong 3 tháng là mục tiêu khả thi nếu bạn có lộ trình rõ ràng và kỷ luật.</p>' +
      '<h3>Tháng 1 — Xây nền</h3>' +
      '<p>Củng cố ngữ pháp cơ bản và 1000 từ vựng học thuật thông dụng.</p>' +
      '<h3>Tháng 2 — Kỹ năng</h3>' +
      '<p>Luyện đều 4 kỹ năng, mỗi ngày 1 bài Listening + 1 bài Reading.</p>' +
      '<h3>Tháng 3 — Chiến thuật phòng thi</h3>' +
      '<p>Làm đề full-test theo giờ thật, rút kinh nghiệm sau mỗi lần.</p>',
  },
  {
    id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa3',
    title: 'Vì sao nghe tiếng Anh mãi không hiểu? 3 sai lầm phổ biến',
    summary:
      'Nghe nhiều nhưng không tiến bộ thường đến từ cách luyện sai. Cùng tìm ra vấn đề.',
    imageUrl: newsImg('sorano-listening'),
    category: 'Luyện nghe',
    author: 'Sorano Team',
    publishedAt: new Date('2026-07-02T09:15:00.000Z'),
    content:
      '<p>Nhiều người nghe hàng giờ mỗi ngày nhưng vẫn không cải thiện. Nguyên nhân thường là:</p>' +
      '<ul><li>Nghe thụ động, không tập trung</li><li>Chọn tài liệu quá khó so với trình độ</li><li>Không luyện chép chính tả (dictation)</li></ul>' +
      '<p>Hãy bắt đầu với nội dung vừa sức, nghe chủ động và kiểm tra lại bằng transcript.</p>',
  },
  {
    id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa4',
    title: 'Cách phát âm chuẩn: bắt đầu từ đâu?',
    summary:
      'Phát âm tốt giúp bạn tự tin giao tiếp. Bắt đầu với bảng IPA và các âm khó với người Việt.',
    imageUrl: newsImg('sorano-speaking'),
    category: 'Phát âm',
    author: 'Thầy David',
    publishedAt: new Date('2026-06-29T06:00:00.000Z'),
    content:
      '<p>Phát âm là nền tảng của giao tiếp. Đừng bỏ qua giai đoạn này!</p>' +
      '<h3>Học bảng phiên âm IPA</h3>' +
      '<p>Nắm 44 âm trong tiếng Anh giúp bạn đọc đúng bất kỳ từ nào.</p>' +
      '<h3>Chú ý các âm khó</h3>' +
      '<p>Người Việt thường nhầm các âm cuối như /s/, /z/, /t/, /d/ và các âm /θ/, /ð/.</p>',
  },
  {
    id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa5',
    title: 'Tiếng Anh giao tiếp: 20 mẫu câu dùng hằng ngày',
    summary:
      'Bộ câu giao tiếp thông dụng giúp bạn phản xạ nhanh trong các tình huống quen thuộc.',
    imageUrl: newsImg('sorano-comm'),
    category: 'Giao tiếp',
    author: 'Sorano Team',
    publishedAt: new Date('2026-06-25T04:45:00.000Z'),
    content:
      '<p>Giao tiếp trôi chảy bắt đầu từ những mẫu câu quen thuộc. Hãy học thuộc và dùng thường xuyên.</p>' +
      '<blockquote>“Practice makes perfect.” — Luyện tập tạo nên sự hoàn hảo.</blockquote>' +
      '<p>Đừng sợ sai — nói nhiều là cách nhanh nhất để tiến bộ.</p>',
  },
  {
    id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa6',
    title: 'Grammar tips: phân biệt Present Perfect và Past Simple',
    summary:
      'Hai thì dễ nhầm nhất khi mới học. Nắm quy tắc và dấu hiệu nhận biết chỉ trong 5 phút.',
    imageUrl: newsImg('sorano-grammar'),
    category: 'Ngữ pháp',
    author: 'Cô Linh Nguyễn',
    publishedAt: new Date('2026-06-22T07:20:00.000Z'),
    content:
      '<p><strong>Past Simple</strong> dùng cho hành động đã kết thúc ở quá khứ với thời điểm xác định.</p>' +
      '<p><strong>Present Perfect</strong> dùng cho hành động có liên hệ tới hiện tại, không nêu thời điểm cụ thể.</p>' +
      '<ul><li>Yesterday, last week → Past Simple</li><li>Already, yet, just, ever → Present Perfect</li></ul>',
  },
];

async function seedNews() {
  for (const n of newsArticles) {
    const { id, ...rest } = n;
    await prisma.news.upsert({
      where: { id },
      update: rest,
      create: n,
    });
  }
}

async function main() {
  await seedBaseData();
  await seedSystemSettings();
  await seedConversionTables();
  await seedAggregationRules();
  await seedRubrics();
  await seedNews();

  const criteriaCount = rubrics.reduce(
    (sum, r) => sum + r.version.criteria.length,
    0,
  );
  console.log(
    `Seeded: ${skills.length} skills, ${lessonTypes.length} lesson types, ${difficulties.length} difficulties, ` +
      `${systemSettings.length} system settings, ${conversionTables.length} conversion tables, ` +
      `${aggregationRules.length} aggregation rules, ${rubrics.length} rubrics (${criteriaCount} criteria), ` +
      `${newsArticles.length} news`,
  );
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
