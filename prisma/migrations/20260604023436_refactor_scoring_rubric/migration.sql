/*
  Warnings:

  - You are about to drop the column `scoringConfig` on the `Test` table. All the data in the column will be lost.
  - You are about to drop the column `audioAnswerUrl` on the `UserAnswer` table. All the data in the column will be lost.
  - You are about to drop the column `score` on the `WritingSubmission` table. All the data in the column will be lost.
  - You are about to drop the `SpeakingAttempt` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `WritingFeedback` table. If the table is not empty, all the data it contains will be lost.
  - A unique constraint covering the columns `[writingSubmissionId]` on the table `UserAnswer` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[audioSubmissionId]` on the table `UserAnswer` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `scoringMode` to the `TestSection` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "ScoringMode" AS ENUM ('AUTO_CONVERSION', 'RUBRIC_BASED');

-- CreateEnum
CREATE TYPE "SectionResultType" AS ENUM ('NUMBER', 'BAND', 'CEFR_LEVEL');

-- CreateEnum
CREATE TYPE "OverallAggregationMethod" AS ENUM ('SUM', 'AVG', 'AVG_ROUND_IELTS', 'CEFR_FROM_RAW', 'MAX', 'CUSTOM');

-- CreateEnum
CREATE TYPE "RubricAggregationMethod" AS ENUM ('AVG', 'WEIGHTED_AVG', 'SUM');

-- CreateEnum
CREATE TYPE "ApplicableSkill" AS ENUM ('WRITING', 'SPEAKING', 'BOTH');

-- CreateEnum
CREATE TYPE "GraderType" AS ENUM ('AI', 'HUMAN');

-- DropForeignKey
ALTER TABLE "SpeakingAttempt" DROP CONSTRAINT "SpeakingAttempt_promptId_fkey";

-- DropForeignKey
ALTER TABLE "SpeakingAttempt" DROP CONSTRAINT "SpeakingAttempt_userId_fkey";

-- DropForeignKey
ALTER TABLE "WritingFeedback" DROP CONSTRAINT "WritingFeedback_reviewerId_fkey";

-- DropForeignKey
ALTER TABLE "WritingFeedback" DROP CONSTRAINT "WritingFeedback_submissionId_fkey";

-- AlterTable
ALTER TABLE "SpeakingPrompt" ADD COLUMN     "defaultRubricVersionId" TEXT;

-- AlterTable
ALTER TABLE "Test" DROP COLUMN "scoringConfig",
ADD COLUMN     "aggregationRuleId" TEXT;

-- AlterTable
ALTER TABLE "TestSection" ADD COLUMN     "conversionTableId" TEXT,
ADD COLUMN     "rubricVersionId" TEXT,
ADD COLUMN     "scoringMode" "ScoringMode" NOT NULL;

-- AlterTable
ALTER TABLE "UserAnswer" DROP COLUMN "audioAnswerUrl",
ADD COLUMN     "audioSubmissionId" TEXT,
ADD COLUMN     "writingSubmissionId" TEXT;

-- AlterTable
ALTER TABLE "WritingPrompt" ADD COLUMN     "defaultRubricVersionId" TEXT;

-- AlterTable
ALTER TABLE "WritingSubmission" DROP COLUMN "score",
ADD COLUMN     "questionId" TEXT,
ADD COLUMN     "testAttemptId" TEXT,
ALTER COLUMN "promptId" DROP NOT NULL;

-- DropTable
DROP TABLE "SpeakingAttempt";

-- DropTable
DROP TABLE "WritingFeedback";

-- CreateTable
CREATE TABLE "AudioSubmission" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "speakingPromptId" TEXT,
    "questionId" TEXT,
    "testAttemptId" TEXT,
    "audioUrl" TEXT NOT NULL,
    "transcript" TEXT,
    "duration" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AudioSubmission_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SectionConversionTable" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "resultType" "SectionResultType" NOT NULL,
    "skill" "SkillType",
    "status" BOOLEAN NOT NULL DEFAULT true,
    "isDeleted" BOOLEAN NOT NULL DEFAULT false,
    "deletedAt" TIMESTAMP(3),
    "createdBy" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SectionConversionTable_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SectionConversionRule" (
    "id" TEXT NOT NULL,
    "tableId" TEXT NOT NULL,
    "rawMin" INTEGER NOT NULL,
    "rawMax" INTEGER NOT NULL,
    "resultValue" TEXT NOT NULL,
    "order" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "SectionConversionRule_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "OverallAggregationRule" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "method" "OverallAggregationMethod" NOT NULL,
    "config" JSONB,
    "status" BOOLEAN NOT NULL DEFAULT true,
    "isDeleted" BOOLEAN NOT NULL DEFAULT false,
    "deletedAt" TIMESTAMP(3),
    "createdBy" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "OverallAggregationRule_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Rubric" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "applicableSkill" "ApplicableSkill" NOT NULL,
    "status" BOOLEAN NOT NULL DEFAULT true,
    "isDeleted" BOOLEAN NOT NULL DEFAULT false,
    "deletedAt" TIMESTAMP(3),
    "createdBy" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Rubric_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RubricVersion" (
    "id" TEXT NOT NULL,
    "rubricId" TEXT NOT NULL,
    "version" INTEGER NOT NULL,
    "aggregationMethod" "RubricAggregationMethod" NOT NULL,
    "isPublished" BOOLEAN NOT NULL DEFAULT false,
    "publishedAt" TIMESTAMP(3),
    "changeLog" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RubricVersion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RubricCriterion" (
    "id" TEXT NOT NULL,
    "versionId" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "minScore" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "maxScore" DOUBLE PRECISION NOT NULL DEFAULT 9,
    "step" DOUBLE PRECISION NOT NULL DEFAULT 0.5,
    "weight" DOUBLE PRECISION NOT NULL DEFAULT 1.0,
    "order" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "RubricCriterion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "GradingSession" (
    "id" TEXT NOT NULL,
    "writingSubmissionId" TEXT,
    "audioSubmissionId" TEXT,
    "rubricVersionId" TEXT NOT NULL,
    "overallScore" DOUBLE PRECISION,
    "graderType" "GraderType" NOT NULL,
    "reviewerId" TEXT,
    "aiModel" TEXT,
    "comment" TEXT,
    "corrections" JSONB,
    "suggestions" TEXT,
    "testAttemptId" TEXT,
    "isPrimary" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "GradingSession_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CriterionScore" (
    "id" TEXT NOT NULL,
    "gradingSessionId" TEXT NOT NULL,
    "rubricCriterionId" TEXT NOT NULL,
    "score" DOUBLE PRECISION NOT NULL,
    "comment" TEXT,

    CONSTRAINT "CriterionScore_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "AudioSubmission_userId_createdAt_idx" ON "AudioSubmission"("userId", "createdAt");

-- CreateIndex
CREATE INDEX "AudioSubmission_speakingPromptId_idx" ON "AudioSubmission"("speakingPromptId");

-- CreateIndex
CREATE INDEX "AudioSubmission_questionId_idx" ON "AudioSubmission"("questionId");

-- CreateIndex
CREATE INDEX "AudioSubmission_testAttemptId_idx" ON "AudioSubmission"("testAttemptId");

-- CreateIndex
CREATE INDEX "SectionConversionTable_resultType_idx" ON "SectionConversionTable"("resultType");

-- CreateIndex
CREATE INDEX "SectionConversionTable_skill_idx" ON "SectionConversionTable"("skill");

-- CreateIndex
CREATE INDEX "SectionConversionTable_status_isDeleted_idx" ON "SectionConversionTable"("status", "isDeleted");

-- CreateIndex
CREATE INDEX "SectionConversionRule_tableId_idx" ON "SectionConversionRule"("tableId");

-- CreateIndex
CREATE UNIQUE INDEX "SectionConversionRule_tableId_rawMin_rawMax_key" ON "SectionConversionRule"("tableId", "rawMin", "rawMax");

-- CreateIndex
CREATE INDEX "OverallAggregationRule_method_idx" ON "OverallAggregationRule"("method");

-- CreateIndex
CREATE INDEX "OverallAggregationRule_status_isDeleted_idx" ON "OverallAggregationRule"("status", "isDeleted");

-- CreateIndex
CREATE INDEX "Rubric_applicableSkill_idx" ON "Rubric"("applicableSkill");

-- CreateIndex
CREATE INDEX "Rubric_status_isDeleted_idx" ON "Rubric"("status", "isDeleted");

-- CreateIndex
CREATE INDEX "RubricVersion_rubricId_isPublished_idx" ON "RubricVersion"("rubricId", "isPublished");

-- CreateIndex
CREATE UNIQUE INDEX "RubricVersion_rubricId_version_key" ON "RubricVersion"("rubricId", "version");

-- CreateIndex
CREATE INDEX "RubricCriterion_versionId_idx" ON "RubricCriterion"("versionId");

-- CreateIndex
CREATE UNIQUE INDEX "RubricCriterion_versionId_code_key" ON "RubricCriterion"("versionId", "code");

-- CreateIndex
CREATE INDEX "GradingSession_writingSubmissionId_idx" ON "GradingSession"("writingSubmissionId");

-- CreateIndex
CREATE INDEX "GradingSession_audioSubmissionId_idx" ON "GradingSession"("audioSubmissionId");

-- CreateIndex
CREATE INDEX "GradingSession_rubricVersionId_idx" ON "GradingSession"("rubricVersionId");

-- CreateIndex
CREATE INDEX "GradingSession_reviewerId_idx" ON "GradingSession"("reviewerId");

-- CreateIndex
CREATE INDEX "GradingSession_testAttemptId_idx" ON "GradingSession"("testAttemptId");

-- CreateIndex
CREATE INDEX "GradingSession_isPrimary_idx" ON "GradingSession"("isPrimary");

-- CreateIndex
CREATE INDEX "CriterionScore_gradingSessionId_idx" ON "CriterionScore"("gradingSessionId");

-- CreateIndex
CREATE INDEX "CriterionScore_rubricCriterionId_idx" ON "CriterionScore"("rubricCriterionId");

-- CreateIndex
CREATE UNIQUE INDEX "CriterionScore_gradingSessionId_rubricCriterionId_key" ON "CriterionScore"("gradingSessionId", "rubricCriterionId");

-- CreateIndex
CREATE INDEX "SpeakingPrompt_defaultRubricVersionId_idx" ON "SpeakingPrompt"("defaultRubricVersionId");

-- CreateIndex
CREATE INDEX "Test_aggregationRuleId_idx" ON "Test"("aggregationRuleId");

-- CreateIndex
CREATE INDEX "TestSection_conversionTableId_idx" ON "TestSection"("conversionTableId");

-- CreateIndex
CREATE INDEX "TestSection_rubricVersionId_idx" ON "TestSection"("rubricVersionId");

-- CreateIndex
CREATE UNIQUE INDEX "UserAnswer_writingSubmissionId_key" ON "UserAnswer"("writingSubmissionId");

-- CreateIndex
CREATE UNIQUE INDEX "UserAnswer_audioSubmissionId_key" ON "UserAnswer"("audioSubmissionId");

-- CreateIndex
CREATE INDEX "WritingPrompt_defaultRubricVersionId_idx" ON "WritingPrompt"("defaultRubricVersionId");

-- CreateIndex
CREATE INDEX "WritingSubmission_questionId_idx" ON "WritingSubmission"("questionId");

-- CreateIndex
CREATE INDEX "WritingSubmission_testAttemptId_idx" ON "WritingSubmission"("testAttemptId");

-- AddForeignKey
ALTER TABLE "SpeakingPrompt" ADD CONSTRAINT "SpeakingPrompt_defaultRubricVersionId_fkey" FOREIGN KEY ("defaultRubricVersionId") REFERENCES "RubricVersion"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WritingPrompt" ADD CONSTRAINT "WritingPrompt_defaultRubricVersionId_fkey" FOREIGN KEY ("defaultRubricVersionId") REFERENCES "RubricVersion"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WritingSubmission" ADD CONSTRAINT "WritingSubmission_questionId_fkey" FOREIGN KEY ("questionId") REFERENCES "Question"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WritingSubmission" ADD CONSTRAINT "WritingSubmission_testAttemptId_fkey" FOREIGN KEY ("testAttemptId") REFERENCES "TestAttempt"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserAnswer" ADD CONSTRAINT "UserAnswer_writingSubmissionId_fkey" FOREIGN KEY ("writingSubmissionId") REFERENCES "WritingSubmission"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserAnswer" ADD CONSTRAINT "UserAnswer_audioSubmissionId_fkey" FOREIGN KEY ("audioSubmissionId") REFERENCES "AudioSubmission"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Test" ADD CONSTRAINT "Test_aggregationRuleId_fkey" FOREIGN KEY ("aggregationRuleId") REFERENCES "OverallAggregationRule"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TestSection" ADD CONSTRAINT "TestSection_conversionTableId_fkey" FOREIGN KEY ("conversionTableId") REFERENCES "SectionConversionTable"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TestSection" ADD CONSTRAINT "TestSection_rubricVersionId_fkey" FOREIGN KEY ("rubricVersionId") REFERENCES "RubricVersion"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AudioSubmission" ADD CONSTRAINT "AudioSubmission_speakingPromptId_fkey" FOREIGN KEY ("speakingPromptId") REFERENCES "SpeakingPrompt"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AudioSubmission" ADD CONSTRAINT "AudioSubmission_questionId_fkey" FOREIGN KEY ("questionId") REFERENCES "Question"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AudioSubmission" ADD CONSTRAINT "AudioSubmission_testAttemptId_fkey" FOREIGN KEY ("testAttemptId") REFERENCES "TestAttempt"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AudioSubmission" ADD CONSTRAINT "AudioSubmission_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SectionConversionRule" ADD CONSTRAINT "SectionConversionRule_tableId_fkey" FOREIGN KEY ("tableId") REFERENCES "SectionConversionTable"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RubricVersion" ADD CONSTRAINT "RubricVersion_rubricId_fkey" FOREIGN KEY ("rubricId") REFERENCES "Rubric"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RubricCriterion" ADD CONSTRAINT "RubricCriterion_versionId_fkey" FOREIGN KEY ("versionId") REFERENCES "RubricVersion"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GradingSession" ADD CONSTRAINT "GradingSession_writingSubmissionId_fkey" FOREIGN KEY ("writingSubmissionId") REFERENCES "WritingSubmission"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GradingSession" ADD CONSTRAINT "GradingSession_audioSubmissionId_fkey" FOREIGN KEY ("audioSubmissionId") REFERENCES "AudioSubmission"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GradingSession" ADD CONSTRAINT "GradingSession_rubricVersionId_fkey" FOREIGN KEY ("rubricVersionId") REFERENCES "RubricVersion"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GradingSession" ADD CONSTRAINT "GradingSession_reviewerId_fkey" FOREIGN KEY ("reviewerId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GradingSession" ADD CONSTRAINT "GradingSession_testAttemptId_fkey" FOREIGN KEY ("testAttemptId") REFERENCES "TestAttempt"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CriterionScore" ADD CONSTRAINT "CriterionScore_gradingSessionId_fkey" FOREIGN KEY ("gradingSessionId") REFERENCES "GradingSession"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CriterionScore" ADD CONSTRAINT "CriterionScore_rubricCriterionId_fkey" FOREIGN KEY ("rubricCriterionId") REFERENCES "RubricCriterion"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
