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
- **SpeakingPrompt** — đề bài speaking với `maxDuration/minDuration`, `context` (interview, cafe...).
- **SpeakingAttempt** — bài nộp: `audioUrl`, `transcript` (STT), 4 score (`pronunciationScore/fluencyScore/accuracyScore/overallScore`), `aiAnalysis` JSON.
- **WritingPrompt** — đề writing với `type` (essay/email/letter/report), `minWords/maxWords`, `timeLimit`.
- **WritingSubmission** — bài nộp với `wordCount`, `timeSpent`, `isDraft`, `score`.
- **WritingFeedback** — feedback (AI hoặc reviewer). 4 band IELTS (`taskAchievement/coherenceCohesion/lexicalResource/grammarAccuracy`) + `corrections` JSON.

## 6. Exercise & Question (Generic)

- **Exercise** — bài tập polymorphic, gắn 1 trong: `lessonId`, `grammarLessonId`, `readingPassageId`, `listeningTrackId`.
- **Question** — câu hỏi đa dạng `type` (MULTIPLE_CHOICE, FILL_BLANK, MATCHING, ORDERING, WORD_ARRANGEMENT, DRAG_DROP, PRONUNCIATION, ...). Có `correctAnswer` (cho fill_blank/short_answer), `metadata` JSON (matching pairs...).
- **QuestionOption** — option của question. `isCorrect` đánh dấu đáp án đúng.
- **ExerciseAttempt** — lần làm bài: `status`, `score`, `isPassed`, `timeSpent`.
- **UserAnswer** — bản ghi answer cho từng question. Dùng được cho cả Exercise và Test (qua `exerciseAttemptId` HOẶC `testAttemptId`). `selectedOptionIds` cho MCQ, `answerText` cho fill/short, `audioAnswerUrl` cho speaking.

## 7. Test / Exam (TOEIC, IELTS, Placement)

- **Test** — đề thi. `type` (PLACEMENT/TOEIC/IELTS/TOEFL/CAMBRIDGE/MOCK/PRACTICE), `durationMinutes`, `attemptLimit`.
- **TestSection** — phần của test (Part 1, Listening, ...). Có `skill`, `durationMinutes`, instructions.
- **TestAttempt** — lượt thi user. Lưu `scaledScore` (TOEIC 990, IELTS 9.0) và `levelResult` (CEFR cho placement test).
- **TestSectionResult** — kết quả theo từng section.

## 8. Gamification

- **UserStats** — counter tổng hợp 1-1 với User. XP (`totalXp/weeklyXp/monthlyXp`), gamification level, `coins/gems/hearts` (kèm `heartsRefillAt`), `currentStreak/longestStreak`, `streakFreezes`.
- **XPTransaction** — log mỗi lần cộng XP. `source` enum (LESSON_COMPLETE, EXERCISE_COMPLETE, TEST_COMPLETE, DAILY_GOAL, STREAK_BONUS, ACHIEVEMENT, REFERRAL, ADMIN_ADJUST, PURCHASE, REVIEW_VOCAB).
- **Achievement** — định nghĩa huy hiệu. `category`, `tier` (1=bronze..4=platinum), `condition` JSON `{ type, value }`, `isSecret`.
- **UserAchievement** — tiến độ user với 1 achievement (`progress` 0-100, `isUnlocked`).
- **StreakLog** — log theo ngày (`@@unique([userId, date])`). `isFrozen` cho ngày dùng freeze.
- **StudySession** — phiên học, đo `duration`, `xpEarned`.

## 9. Social (Review / Comment / Reaction / Post / Follow)

- **Review** — đánh giá course (1-5 sao). Unique per `(userId, courseId)`.
- **Comment** — bình luận polymorphic qua `(targetType, targetId)`. `targetType` enum: LESSON/COURSE/POST/VOCABULARY/GRAMMAR/WRITING_SUBMISSION. Hỗ trợ reply qua `parentId`. Có relation đặc biệt `Comment_lesson_fkey` map về Lesson (chỉ work khi targetType=LESSON; FK NoAction để Prisma không enforce với target khác).
- **Reaction** — like/love/... polymorphic. Unique `(userId, targetType, targetId)`. Cũng có FK trick `Reaction_comment_fkey`.
- **Post** — bài viết user-generated trong community.
- **Follow** — quan hệ follower↔following (User self-relation).

## 10. Notification

- **Notification** — thông báo gửi đến 1 user. `type` enum (SYSTEM/REMINDER/ACHIEVEMENT/STREAK/COURSE/COMMENT/PROMOTION/ANNOUNCEMENT/AI_FEEDBACK), `data` JSON (deeplink/params).
- **NotificationSetting** — cài đặt 1-1 với User: bật/tắt từng kênh, `reminderTime`, `quietHoursStart/End`.
- **DeviceToken** — push token FCM/APNs theo `platform` (IOS/ANDROID/WEB).

## 11. AI Tutor

- **AIConversation** — phiên chat AI. `type` (TUTOR/ROLEPLAY/TRANSLATION/GRAMMAR_CHECK/PRONUNCIATION_COACH/WRITING_REVIEW), `context` (system prompt), `scenario`.
- **AIMessage** — message trong conversation. `role` (USER/ASSISTANT/SYSTEM), `tokensUsed`, `model`, `correction` JSON (sửa lỗi nếu là user msg).
- **AIUsage** — log token usage / cost theo `feature` + `model`.

## 12. Media

- **Media** — bảng generic cho upload (image/audio/video/document/subtitle). Lưu `storage` (s3/supabase/cloudinary), `bucket`, `path`, metadata kích thước/thời lượng.

## 13. Admin / System

- **AuditLog** — log action của admin (action, method, endpoint, statusCode, ipAddress, userAgent, metadata JSON).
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
4. **`UserAnswer`** dùng chung cho Exercise và Test — luôn check 1 trong 2 FK (`exerciseAttemptId` hoặc `testAttemptId`) có giá trị khi tạo bản ghi.
5. **Counter cache** (UserStats, Course.enrollmentCount, Comment.likeCount, ...): cập nhật trong transaction cùng action chính, hoặc dùng background job — không tin tưởng giá trị nếu chưa migrate.
6. **CEFR vs Gamification Level**: User có 2 khái niệm level — `User.levelId` (CEFR A1..C2) và `UserStats.currentLevel` (level XP từ 1 trở lên). Đừng nhầm.
7. **Subscription & Payment đã bị gỡ bỏ** khỏi schema. Course không còn `type/price/currency` (mọi khoá là miễn phí). `XPSource.PURCHASE` vẫn còn enum value nhưng chưa flow nào dùng — giữ để mở rộng tương lai.
