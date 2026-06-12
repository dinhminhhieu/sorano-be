import { Question, QuestionOption, QuestionType } from '@prisma/client';

/**
 * Logic chấm câu khách quan + khử đáp án — DÙNG CHUNG giữa exercise-attempts
 * và test-attempts để tránh phân kỳ. Thuần (pure), không phụ thuộc Prisma client.
 */

export type QuestionWithOptions = Question & { options: QuestionOption[] };

/** Đáp án tối thiểu cần để chấm 1 câu khách quan. */
export interface ObjectiveAnswer {
  selectedOptionIds?: string[];
  answerText?: string | null;
}

export interface GradeResult {
  isCorrect: boolean;
  autoGraded: boolean;
}

// Các type KHÔNG chấm tự động: lưu đáp án, 0 điểm, không tính vào maxScore.
// (tự luận / cần thao tác cấu trúc → chấm bằng rubric hoặc tay)
export const NON_AUTO_TYPES: QuestionType[] = [
  QuestionType.MATCHING,
  QuestionType.ORDERING,
  QuestionType.DRAG_DROP,
  QuestionType.ESSAY,
  QuestionType.SPEAKING_REPEAT,
  QuestionType.SPEAKING_FREE,
  QuestionType.PRONUNCIATION,
];

export function isAutoGradedType(type: QuestionType): boolean {
  return !NON_AUTO_TYPES.includes(type);
}

/**
 * Chấm 1 câu. `autoGraded=false` nghĩa là không chấm tự động được
 * (subjective hoặc thiếu đáp án-key) → không tính vào maxScore.
 */
export function gradeQuestion(
  question: QuestionWithOptions,
  answer?: ObjectiveAnswer,
): GradeResult {
  if (NON_AUTO_TYPES.includes(question.type)) {
    return { isCorrect: false, autoGraded: false };
  }

  const correctOptionIds = question.options
    .filter((o) => o.isCorrect)
    .map((o) => o.id)
    .sort();
  const accepted = acceptedAnswers(question);
  const hasKey = correctOptionIds.length > 0 || accepted.length > 0;

  if (!hasKey) return { isCorrect: false, autoGraded: false };
  if (!answer) return { isCorrect: false, autoGraded: true }; // bỏ trống nhưng vẫn tính maxScore

  if (correctOptionIds.length > 0) {
    const selected = [...(answer.selectedOptionIds ?? [])].sort();
    return {
      isCorrect: arraysEqual(correctOptionIds, selected),
      autoGraded: true,
    };
  }
  return {
    isCorrect: accepted.includes(normalize(answer.answerText)),
    autoGraded: true,
  };
}

/** Khử đáp án trước khi gửi câu hỏi cho client làm bài. */
export function sanitizeQuestionForPlay(question: QuestionWithOptions) {
  return {
    id: question.id,
    type: question.type,
    content: question.content,
    translation: question.translation,
    imageUrl: question.imageUrl,
    audioUrl: question.audioUrl,
    videoUrl: question.videoUrl,
    hint: question.hint,
    points: question.points,
    order: question.order,
    options: question.options.map((o) => ({
      id: o.id,
      content: o.content,
      imageUrl: o.imageUrl,
      audioUrl: o.audioUrl,
      order: o.order,
    })),
  };
}

// Tập đáp án text chấp nhận: correctAnswer + metadata.acceptedAnswers (đã normalize).
function acceptedAnswers(question: Question): string[] {
  const list: string[] = [];
  if (
    typeof question.correctAnswer === 'string' &&
    question.correctAnswer.trim()
  ) {
    list.push(question.correctAnswer);
  }
  const meta = question.metadata as { acceptedAnswers?: unknown } | null;
  if (meta && Array.isArray(meta.acceptedAnswers)) {
    for (const a of meta.acceptedAnswers) {
      if (typeof a === 'string') list.push(a);
    }
  }
  return list.map(normalize);
}

function normalize(value?: string | null): string {
  return (value ?? '').trim().toLowerCase().replace(/\s+/g, ' ');
}

function arraysEqual(a: string[], b: string[]): boolean {
  return a.length === b.length && a.every((v, i) => v === b[i]);
}
