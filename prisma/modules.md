# Prisma Schema — Module Overview (Sorano Backend)

Tóm tắt các nhóm model trong `schema.prisma`. Mục đích: AI Assistant đọc file này trước thay vì scan nguyên schema 1800+ dòng. Khi cần chi tiết field/index thì mới mở `schema.prisma` ở đoạn tương ứng.

> Quy ước: mọi model đều có `createdAt`, `updatedAt`, và phần lớn có `isDeleted` + `deletedAt` (soft delete). Không liệt kê lại các trường chung này ở dưới — chỉ ghi các trường nghiệp vụ đặc biệt.

---

## 1. User & Auth

- **User** — bảng người dùng trung tâm. `passwordHash` (bcrypt, có thể null) + profile, role (`USER/ADMIN/CONTENT_EDITOR/MODERATOR`), preferences học tập (`learningGoal`, `dailyGoalMinutes`, `preferredAccent`), OTP state (`otpCode/otpExpiresAt/otpAttempts/otpSentAt`), referral (`referralCode/referredById`), ban state.
- **RefreshToken** — JWT refresh token đã được sha256-hash, dùng để rotate/revoke session. Trường: `tokenHash` unique, `userAgent`, `ipAddress`, `expiresAt`, `revokedAt`. Cascade khi user bị xoá.
- **Level** — CEFR levels (A1..C2). Có thang TOEIC/IELTS để chuyển đổi.
- **Topic** — chủ đề nội dung (du lịch, công sở, IT...) dùng chung cho vocab/grammar/reading/listening/course.

## 2. Vocabulary & SRS

- **Vocabulary** — từ vựng, gắn 1 topic. Lưu nhiều giọng audio (US/UK/AU). `cefrLevel` denormalize để query nhanh + sort default `[cefrLevel asc, word asc]`.
- **Meaning** — 1 từ có nhiều nghĩa theo `partOfSpeech` (noun/verb/...). Mang synonyms/antonyms.
- **Definition** — định nghĩa cụ thể trong 1 meaning, kèm example + audio example.
- **UserVocabulary** — bảng SRS theo SM-2/Anki. Trường quan trọng: `easeFactor`, `interval`, `repetitions`, `lapses`, `nextReviewAt`, `status` (NEW/LEARNING/REVIEWING/MASTERED/SKIPPED).
- **FlashcardDeck** — bộ thẻ. `userId=null` → deck official của admin.
- **FlashcardCard** — thẻ trong deck. Có thể link `vocabularyId` hoặc custom (`frontText`/`backText`/audio/image).

## 3. Course / Unit / Lesson

- **Course** — khoá học miễn phí. `skill` (LISTENING/SPEAKING/...). Aggregate counter (`totalUnits/totalLessons/durationMinutes/enrollmentCount/rating`) tự sync khi Units/Lessons CRUD.
- **CourseTopic** — junction Course↔Topic (M-N). Composite PK `@@id([courseId, topicId])`, không có `id` riêng. Cascade delete cả 2 chiều. Chỉ có `createdAt` (không có `updatedAt`/soft delete — ngoại lệ so với quy ước chung).
- **Unit** — section trong course, có order và `isLocked`.
- **Lesson** — đơn vị học. `type` (VIDEO/AUDIO/READING/...), có `xpReward`, `coinReward`, `isPreview` (đánh dấu lesson preview/teaser cho landing), `passingScore`.
- **LessonResource** — file đính kèm bài học. Trường: `title`, `url`, `type` (enum `MediaType`: image/audio/video/document/subtitle), `size` (bytes, nullable), `order`. Cascade khi Lesson bị xoá. Chỉ có `createdAt` (không `updatedAt`/soft delete — ngoại lệ so với quy ước chung).
- **CourseEnrollment** — user đăng ký course, track `progress` (0-100), `status`, `certificateUrl`.
- **LessonProgress** — tiến độ từng lesson: `score`, `bestScore`, `attempts`, `timeSpent`, `lastPosition` (cho video).

## 4. Grammar

- **GrammarCategory** — nhóm chủ đề ngữ pháp (Tenses, Modals, ...).
- **GrammarLesson** — bài ngữ pháp. Có `formula` (vd `S + V(s/es) + O`), `examples` JSON, `levelId`, `topicId`.
- **UserGrammarProgress** — tiến độ user.

## 5. Four Skills (Reading / Listening / Speaking / Writing)

- **ReadingPassage** — bài đọc với `content`, `translation`, `wordCount`, optional `audioUrl` (đọc kèm).
- **ListeningTrack** — audio + transcript + subtitle. Có `accent`, `speakerCount`.
- **SpeakingPrompt** — đề bài speaking với `maxDuration/minDuration`, `context` (interview, cafe...). Có `defaultRubricVersionId` (named relation `SpeakingPromptDefaultRubric`) để chỉ định rubric chấm mặc định khi dùng standalone — có thể bị `TestSection` override khi prompt đó nằm trong đề thi.
- **AudioSubmission** — bài nộp speaking (thay thế `SpeakingAttempt` cũ). **Polymorphic dual FK:** đúng 1 trong (`speakingPromptId`, `questionId`) NOT NULL — `speakingPromptId` khi làm prompt standalone, `questionId` khi trả lời câu SPEAKING_* trong test. Optional `testAttemptId` để link về lượt thi. Chỉ chứa data attempt (`audioUrl`, `transcript` STT, `duration`); **điểm số không lưu ở đây** — đã chuyển hết sang `GradingSession` (xem Section 8).
- **WritingPrompt** — đề writing với `type` (essay/email/letter/report), `minWords/maxWords`, `timeLimit`. Có `defaultRubricVersionId` (named relation `WritingPromptDefaultRubric`) cho rubric chấm mặc định.
- **WritingSubmission** — bài nộp writing. **Polymorphic dual FK:** đúng 1 trong (`promptId`, `questionId`) NOT NULL — `promptId` khi làm prompt standalone, `questionId` khi trả lời câu ESSAY trong test. Optional `testAttemptId`. Trường: `content`, `wordCount`, `timeSpent`, `isDraft`. **Không có cột `score`** — điểm số tách hẳn sang `GradingSession`.

> **Đã xoá:** `SpeakingAttempt` (thay bằng `AudioSubmission` + `GradingSession`) và `WritingFeedback` (toàn bộ field như `taskAchievement/coherenceCohesion/lexicalResource/grammarAccuracy/comment/corrections/suggestions` đã được hấp thụ vào `GradingSession` + `CriterionScore`).

## 6. Exercise & Question (Generic)

- **Exercise** — bài tập polymorphic, gắn 1 trong: `lessonId`, `grammarLessonId`, `readingPassageId`, `listeningTrackId`.
- **Question** — câu hỏi đa dạng `type` (MULTIPLE_CHOICE, FILL_BLANK, MATCHING, ORDERING, WORD_ARRANGEMENT, DRAG_DROP, PRONUNCIATION, ...). Có `correctAnswer` (cho fill_blank/short_answer), `metadata` JSON (matching pairs...).
- **QuestionOption** — option của question. `isCorrect` đánh dấu đáp án đúng.
- **ExerciseAttempt** — lần làm bài: `status`, `score`, `isPassed`, `timeSpent`.
- **UserAnswer** — entry point **universal** cho answer của mọi loại question. Dùng được cho cả Exercise và Test (qua `exerciseAttemptId` HOẶC `testAttemptId`). Convention theo `Question.type`:
  - MCQ (MULTIPLE_CHOICE/MULTIPLE_SELECT/IMAGE_CHOICE/...) → `selectedOptionIds[]`
  - FILL_BLANK / SHORT_ANSWER / WORD_ARRANGEMENT → `answerText`
  - ESSAY → tạo `WritingSubmission` trước, rồi link qua `writingSubmissionId` (unique 1-1)
  - SPEAKING_* / PRONUNCIATION → tạo `AudioSubmission` trước, rồi link qua `audioSubmissionId` (unique 1-1)
  - MATCHING / DRAG_DROP → `metadata` JSON (zone mapping, matching pairs...)
  - **Không còn** cột `audioAnswerUrl` (đã move vào `AudioSubmission.audioUrl`). AI scoring (pronunciation/fluency/accuracy) cũng không còn trong `metadata` — đã chuyển sang `GradingSession`.

## 7. Test / Exam (TOEIC, IELTS, Placement)

- **Test** — đề thi. `type` (PLACEMENT/TOEIC/IELTS/TOEFL/CAMBRIDGE/MOCK/PRACTICE), `durationMinutes`, `attemptLimit`. **Không còn cột `scoringConfig` JSON** — thay bằng `aggregationRuleId` trỏ tới `OverallAggregationRule` (rule gộp điểm các section thành điểm tổng).
- **TestSection** — phần của test (Part 1, Listening, ...). Có `skill`, `durationMinutes`, `instructions`. **Homogeneous scoring constraint:** 1 section thuần 1 chế độ chấm — field `scoringMode` (AUTO_CONVERSION | RUBRIC_BASED):
  - `AUTO_CONVERSION` → trỏ `conversionTableId` (bảng raw→scaled cho L/R)
  - `RUBRIC_BASED` → trỏ `rubricVersionId` (named relation `TestSectionRubric`, snapshot rubric chấm tự luận S/W)
- **TestAttempt** — lượt thi user. Lưu `scaledScore` (TOEIC 990, IELTS 9.0) và `levelResult` (CEFR cho placement test). Có inverse relations tới `writingSubmissions`, `audioSubmissions`, `gradingSessions` để service aggregate điểm phần tự luận về `TestSectionResult`. Logic chuyển `SUBMITTED → GRADED` xử lý ở service layer (chỉ khi mọi `GradingSession` của attempt đã complete).
- **TestSectionResult** — kết quả theo từng section. `score`/`maxScore` được snapshot tại thời điểm submit — **không tính lại** khi `SectionConversionTable` hoặc rubric thay đổi sau này.

## 8. Test Scoring (Score Conversion + Rubric + Grading)

Tách rời 2 cơ chế chấm điểm trong hệ thống Test/Exam:
- **Module 1 (Score Conversion):** dành cho trắc nghiệm (L/R) — quy đổi raw → scaled qua bảng ánh xạ.
- **Module 2 (Rubric):** dành cho tự luận (S/W) — chấm theo tiêu chí động bởi AI hoặc Teacher.
Mọi phiên chấm tự luận đều đi qua `GradingSession` (thay thế hoàn toàn `WritingFeedback` cũ).

### Module 1 — Score Conversion

- **SectionConversionTable** — bảng quy đổi raw → scaled cho 1 phần thi cụ thể. Vd: "TOEIC Listening 2023", "IELTS Reading Academic". Field: `name`, `resultType` (NUMBER/BAND/CEFR_LEVEL), optional `skill` filter. 1 bảng có thể được nhiều `TestSection` dùng chung.
- **SectionConversionRule** — 1 dòng trong bảng quy đổi: range `[rawMin, rawMax]` ánh xạ tới `resultValue` (lưu dạng string để cover số/band/CEFR). Vd:
  - IELTS Reading: `(39, 40) → "9.0"`, `(37, 38) → "8.5"`
  - TOEIC Listening: `(0, 5) → "5"`, `(6, 7) → "10"`
  - Placement: `(0, 10) → "A1"`, `(11, 20) → "A2"`
- **OverallAggregationRule** — rule gộp điểm các section thành điểm tổng của Test. Gắn vào `Test.aggregationRuleId`. Field `method`: `SUM` (TOEIC: L+R), `AVG_ROUND_IELTS` (IELTS: avg → round 0.5), `CEFR_FROM_RAW` (Placement: thresholds → CEFR), `AVG`, `MAX`, hoặc `CUSTOM` (đọc formula từ `config` JSON).

### Module 2 — Rubric (versioned)

- **Rubric** — logical entity ổn định, **không** chứa criteria cụ thể. Vd: "IELTS Writing Task 2", "TOEIC Speaking", "Custom Essay Grade". Field `applicableSkill` (WRITING/SPEAKING/BOTH) để filter UI khi admin gắn rubric vào prompt/section.
- **RubricVersion** — **snapshot immutable** của rubric tại 1 lần publish. Sửa rubric = tạo version mới (qua `Rubric.versions[]`), version cũ giữ nguyên. Field: `version` (Int, unique theo rubric), `aggregationMethod` (AVG/WEIGHTED_AVG/SUM — cách gộp `CriterionScore` thành `overallScore`), `isPublished`, `publishedAt`, `changeLog`. `WritingPrompt`/`SpeakingPrompt` link default version qua named relations; `TestSection` có thể override qua `TestSectionRubric`.
- **RubricCriterion** — 1 tiêu chí trong 1 version. Field: `code` (vd "TASK_ACHIEVEMENT", "PRONUNCIATION"), `name`, `description`, `minScore/maxScore/step` (vd IELTS: 0–9 step 0.5; TOEIC Speaking pronunciation: 0–3 step 1), `weight` (chỉ dùng khi `aggregationMethod=WEIGHTED_AVG`). Unique `(versionId, code)`.

### Grading — phiên chấm thực tế

- **GradingSession** — 1 phiên chấm 1 submission theo 1 rubric version. **Polymorphic dual FK:** đúng 1 trong (`writingSubmissionId`, `audioSubmissionId`) NOT NULL. Snapshot `rubricVersionId` (`onDelete: Restrict`) để điểm cũ không bị ảnh hưởng khi rubric đổi. **Hấp thụ toàn bộ `WritingFeedback` cũ:** `overallScore`, `comment`, `corrections` JSON, `suggestions`, `reviewerId` (named relation `GradingReviewer` về `User`). Field thêm:
  - `graderType` (AI/HUMAN), `aiModel` (tên model AI nếu graderType=AI)
  - `isPrimary` Boolean — đánh dấu phiên chấm official khi 1 submission có nhiều phiên (vd AI nháp trước → Teacher chính thức đè lên). App-level enforce: 1 submission chỉ 1 primary tại 1 thời điểm.
  - `testAttemptId` (nullable) — nếu submission thuộc test, link để service dễ aggregate điểm về `TestSectionResult`.
- **CriterionScore** — điểm chi tiết của 1 criterion trong 1 grading session. Unique `(gradingSessionId, rubricCriterionId)`. `score` Float — validate theo `RubricCriterion.minScore/maxScore/step` ở app level (Prisma không enforce range).

## 9. Gamification

- **UserStats** — counter tổng hợp 1-1 với User. XP (`totalXp/weeklyXp/monthlyXp`), gamification level, `coins/gems/hearts` (kèm `heartsRefillAt`), `currentStreak/longestStreak`, `streakFreezes`.
- **XPTransaction** — log mỗi lần cộng XP. `source` enum (LESSON_COMPLETE, EXERCISE_COMPLETE, TEST_COMPLETE, DAILY_GOAL, STREAK_BONUS, ACHIEVEMENT, REFERRAL, ADMIN_ADJUST, PURCHASE, REVIEW_VOCAB).
- **Achievement** — định nghĩa huy hiệu. `category`, `tier` (1=bronze..4=platinum), `condition` JSON `{ type, value }`, `isSecret`.
- **UserAchievement** — tiến độ user với 1 achievement (`progress` 0-100, `isUnlocked`).
- **StreakLog** — log theo ngày (`@@unique([userId, date])`). `isFrozen` cho ngày dùng freeze.
- **StudySession** — phiên học, đo `duration`, `xpEarned`.

## 10. Social (Review / Comment / Reaction / Post / Follow)

- **Review** — đánh giá course (1-5 sao). Unique per `(userId, courseId)`.
- **Comment** — bình luận polymorphic qua `(targetType, targetId)`. `targetType` enum: LESSON/COURSE/POST/VOCABULARY/GRAMMAR/WRITING_SUBMISSION. Hỗ trợ reply qua `parentId`. Có relation đặc biệt `Comment_lesson_fkey` map về Lesson (chỉ work khi targetType=LESSON; FK NoAction để Prisma không enforce với target khác).
- **Reaction** — like/love/... polymorphic. Unique `(userId, targetType, targetId)`. Cũng có FK trick `Reaction_comment_fkey`.
- **Post** — bài viết user-generated trong community.
- **Follow** — quan hệ follower↔following (User self-relation).

## 11. Notification

- **Notification** — thông báo gửi đến 1 user. `type` enum (SYSTEM/REMINDER/ACHIEVEMENT/STREAK/COURSE/COMMENT/PROMOTION/ANNOUNCEMENT/AI_FEEDBACK), `data` JSON (deeplink/params).
- **NotificationSetting** — cài đặt 1-1 với User: bật/tắt từng kênh, `reminderTime`, `quietHoursStart/End`.
- **DeviceToken** — push token FCM/APNs theo `platform` (IOS/ANDROID/WEB).

## 12. AI Tutor

- **AIConversation** — phiên chat AI. `type` (TUTOR/ROLEPLAY/TRANSLATION/GRAMMAR_CHECK/PRONUNCIATION_COACH/WRITING_REVIEW), `context` (system prompt), `scenario`.
- **AIMessage** — message trong conversation. `role` (USER/ASSISTANT/SYSTEM), `tokensUsed`, `model`, `correction` JSON (sửa lỗi nếu là user msg).
- **AIUsage** — log token usage / cost theo `feature` + `model`.

## 13. Media

- **Media** — bảng generic cho upload (image/audio/video/document/subtitle). Lưu `storage` (s3/supabase/cloudinary), `bucket`, `path`, metadata kích thước/thời lượng.

## 14. Admin / System

- **AuditLog** — log action của admin (action, method, endpoint, statusCode, ipAddress, userAgent, metadata JSON).
- **EmailLog** — lịch sử admin gửi email. `batchId` group 1 lần gửi, `recipientUserId` **nullable** (null khi gửi tới email nhập tay), `recipientEmail` snapshot, `status` (`SENT`/`FAILED`, enum `EmailStatus`), `sentByAdminId`. Xem `src/modules/admin/emails-module.md`.
- **EmailTemplate** — mẫu email HTML tái sử dụng (name, subject, body @db.Text, isActive). Soft delete. Admin CRUD tại `admin/email-templates`.
- **SystemSetting** — key-value setting toàn hệ thống. `isPublic` quyết định client có đọc được không.
- **Banner** — banner UI có lịch start/end, click/view tracking.
- **Announcement** — thông báo broadcast (`audience`: all/premium/free).
- **Report** — báo cáo vi phạm. `targetType` enum (COMMENT/REVIEW/POST/USER/CONTENT), workflow trạng thái (PENDING/REVIEWING/RESOLVED/REJECTED).
- **Feedback** — góp ý từ user (bug/suggestion/other). Có `rating`, `appVersion`, `platform`.
- **FAQ** — câu hỏi thường gặp.
- **AppVersion** — phiên bản app theo platform, có `forceUpdate` và `minVersion` để chặn version cũ.

---

## Quy ước & lưu ý chung khi dùng schema

1. **Soft delete:** dùng `isDeleted=true` + `deletedAt`. KHÔNG dùng `prisma.<model>.delete()` trừ khi user explicit yêu cầu hard delete.
2. **`status: Boolean`** trên content model nghĩa là enabled/disabled (publish gate). Khác với `isDeleted`.
3. **Polymorphic relations** (Comment/Reaction): tránh dùng Prisma include trực tiếp tới `target` — phải switch theo `targetType` ở service layer.
4. **`UserAnswer`** dùng chung cho Exercise và Test — luôn check 1 trong 2 FK (`exerciseAttemptId` hoặc `testAttemptId`) có giá trị khi tạo bản ghi. Với ESSAY/SPEAKING_*: tạo `WritingSubmission`/`AudioSubmission` trước rồi link qua FK 1-1 (`writingSubmissionId @unique` / `audioSubmissionId @unique`) — không lưu text/audio trực tiếp trong UserAnswer.
5. **Counter cache** (UserStats, Course.enrollmentCount, Comment.likeCount, ...): cập nhật trong transaction cùng action chính, hoặc dùng background job — không tin tưởng giá trị nếu chưa migrate.
6. **CEFR vs Gamification Level**: User có 2 khái niệm level — `User.levelId` (CEFR A1..C2) và `UserStats.currentLevel` (level XP từ 1 trở lên). Đừng nhầm.
7. **Subscription & Payment đã bị gỡ bỏ** khỏi schema. Course không còn `type/price/currency` (mọi khoá là miễn phí). `XPSource.PURCHASE` vẫn còn enum value nhưng chưa flow nào dùng — giữ để mở rộng tương lai.
8. **Polymorphic dual-FK pattern** áp dụng cho 3 entity: `WritingSubmission` (`promptId`/`questionId`), `AudioSubmission` (`speakingPromptId`/`questionId`), `GradingSession` (`writingSubmissionId`/`audioSubmissionId`). Quy ước: **đúng 1 trong 2 FK NOT NULL** — Prisma không enforce, phải validate ở service layer hoặc thêm CHECK constraint trong migration: `CHECK ((colA IS NOT NULL) <> (colB IS NOT NULL))`.
9. **Rubric versioning (immutable):** không sửa trực tiếp `RubricVersion` đã publish. Cần đổi criteria → tạo version mới qua `Rubric.versions[]`. `GradingSession` luôn snapshot `rubricVersionId` (`onDelete: Restrict`) — bài chấm cũ không bị ảnh hưởng khi rubric update.
10. **Score snapshot:** điểm trong `TestAttempt.scaledScore`, `TestSectionResult.score`, `GradingSession.overallScore`, `CriterionScore.score` đều là snapshot tại thời điểm submit/chấm. **Không tính lại** khi `SectionConversionTable` hoặc rubric thay đổi sau này (trừ khi có nghiệp vụ phúc khảo/chấm lại đặc biệt).
11. **Homogeneous TestSection:** 1 `TestSection` chỉ 1 `scoringMode` (AUTO_CONVERSION hoặc RUBRIC_BASED), **không mix** MC + tự luận trong cùng section. Service dựa vào `scoringMode` để biết dùng `conversionTable` hay `rubricVersion`. Khi seed/admin tạo test phải đảm bảo tất cả `Question` trong section đó cùng loại scoring.
12. **Async grading state transition:** Test có RUBRIC_BASED section → `TestAttempt.status` chỉ chuyển `SUBMITTED → GRADED` khi tất cả `GradingSession` của attempt complete. Logic này xử lý ở service layer (hook sau khi GradingSession update primary), schema enum `AttemptStatus` không enforce.
13. **AI scoring đã rời khỏi UserAnswer.metadata:** trước đây `UserAnswer.metadata` lưu cả pronunciation/fluency/accuracy/STT transcript cho SPEAKING. Sau refactor, `metadata` **chỉ còn** structural data cho MATCHING/DRAG_DROP. AI scoring → `GradingSession` + `CriterionScore`, STT transcript → `AudioSubmission.transcript`.
