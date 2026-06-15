/*
  Warnings:

  - You are about to drop the column `difficulty` on the `Course` table. All the data in the column will be lost.
  - You are about to drop the column `skill` on the `Course` table. All the data in the column will be lost.
  - You are about to drop the column `skill` on the `Exercise` table. All the data in the column will be lost.
  - You are about to drop the column `skill` on the `Lesson` table. All the data in the column will be lost.
  - You are about to drop the column `type` on the `Lesson` table. All the data in the column will be lost.
  - You are about to drop the column `difficulty` on the `Question` table. All the data in the column will be lost.
  - You are about to drop the column `skill` on the `SectionConversionTable` table. All the data in the column will be lost.
  - You are about to drop the column `difficulty` on the `SpeakingPrompt` table. All the data in the column will be lost.
  - You are about to drop the column `skill` on the `TestSection` table. All the data in the column will be lost.
  - You are about to drop the column `difficulty` on the `WritingPrompt` table. All the data in the column will be lost.

*/
-- DropIndex
DROP INDEX "Course_skill_idx";

-- DropIndex
DROP INDEX "Exercise_skill_idx";

-- DropIndex
DROP INDEX "Lesson_skill_idx";

-- DropIndex
DROP INDEX "Lesson_type_idx";

-- DropIndex
DROP INDEX "Question_difficulty_idx";

-- DropIndex
DROP INDEX "SectionConversionTable_skill_idx";

-- DropIndex
DROP INDEX "SpeakingPrompt_difficulty_idx";

-- DropIndex
DROP INDEX "TestSection_skill_idx";

-- DropIndex
DROP INDEX "WritingPrompt_difficulty_idx";

-- AlterTable
ALTER TABLE "Course" DROP COLUMN "difficulty",
DROP COLUMN "skill",
ADD COLUMN     "difficultyId" TEXT,
ADD COLUMN     "skillId" TEXT;

-- AlterTable
ALTER TABLE "Exercise" DROP COLUMN "skill",
ADD COLUMN     "skillId" TEXT;

-- AlterTable
ALTER TABLE "Lesson" DROP COLUMN "skill",
DROP COLUMN "type",
ADD COLUMN     "skillId" TEXT,
ADD COLUMN     "typeId" TEXT;

-- AlterTable
ALTER TABLE "Question" DROP COLUMN "difficulty",
ADD COLUMN     "difficultyId" TEXT;

-- AlterTable
ALTER TABLE "SectionConversionTable" DROP COLUMN "skill",
ADD COLUMN     "skillId" TEXT;

-- AlterTable
ALTER TABLE "SpeakingPrompt" DROP COLUMN "difficulty",
ADD COLUMN     "difficultyId" TEXT;

-- AlterTable
ALTER TABLE "TestSection" DROP COLUMN "skill",
ADD COLUMN     "skillId" TEXT;

-- AlterTable
ALTER TABLE "WritingPrompt" DROP COLUMN "difficulty",
ADD COLUMN     "difficultyId" TEXT;

-- DropEnum
DROP TYPE "LessonType";

-- DropEnum
DROP TYPE "SkillType";

-- CreateTable
CREATE TABLE "Skill" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "description" TEXT,
    "order" INTEGER NOT NULL DEFAULT 0,
    "status" BOOLEAN NOT NULL DEFAULT true,
    "deletedAt" TIMESTAMP(3),
    "isDeleted" BOOLEAN NOT NULL DEFAULT false,
    "createdBy" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Skill_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LessonType" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "description" TEXT,
    "order" INTEGER NOT NULL DEFAULT 0,
    "status" BOOLEAN NOT NULL DEFAULT true,
    "deletedAt" TIMESTAMP(3),
    "isDeleted" BOOLEAN NOT NULL DEFAULT false,
    "createdBy" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "LessonType_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Difficulty" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "value" INTEGER NOT NULL,
    "description" TEXT,
    "order" INTEGER NOT NULL DEFAULT 0,
    "status" BOOLEAN NOT NULL DEFAULT true,
    "deletedAt" TIMESTAMP(3),
    "isDeleted" BOOLEAN NOT NULL DEFAULT false,
    "createdBy" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Difficulty_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Skill_name_key" ON "Skill"("name");

-- CreateIndex
CREATE UNIQUE INDEX "Skill_slug_key" ON "Skill"("slug");

-- CreateIndex
CREATE INDEX "Skill_status_idx" ON "Skill"("status");

-- CreateIndex
CREATE INDEX "Skill_slug_idx" ON "Skill"("slug");

-- CreateIndex
CREATE INDEX "Skill_order_idx" ON "Skill"("order");

-- CreateIndex
CREATE UNIQUE INDEX "LessonType_name_key" ON "LessonType"("name");

-- CreateIndex
CREATE UNIQUE INDEX "LessonType_slug_key" ON "LessonType"("slug");

-- CreateIndex
CREATE INDEX "LessonType_status_idx" ON "LessonType"("status");

-- CreateIndex
CREATE INDEX "LessonType_slug_idx" ON "LessonType"("slug");

-- CreateIndex
CREATE INDEX "LessonType_order_idx" ON "LessonType"("order");

-- CreateIndex
CREATE UNIQUE INDEX "Difficulty_name_key" ON "Difficulty"("name");

-- CreateIndex
CREATE UNIQUE INDEX "Difficulty_slug_key" ON "Difficulty"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "Difficulty_value_key" ON "Difficulty"("value");

-- CreateIndex
CREATE INDEX "Difficulty_status_idx" ON "Difficulty"("status");

-- CreateIndex
CREATE INDEX "Difficulty_slug_idx" ON "Difficulty"("slug");

-- CreateIndex
CREATE INDEX "Difficulty_order_idx" ON "Difficulty"("order");

-- CreateIndex
CREATE INDEX "Course_skillId_idx" ON "Course"("skillId");

-- CreateIndex
CREATE INDEX "Course_difficultyId_idx" ON "Course"("difficultyId");

-- CreateIndex
CREATE INDEX "Exercise_skillId_idx" ON "Exercise"("skillId");

-- CreateIndex
CREATE INDEX "Lesson_typeId_idx" ON "Lesson"("typeId");

-- CreateIndex
CREATE INDEX "Lesson_skillId_idx" ON "Lesson"("skillId");

-- CreateIndex
CREATE INDEX "Question_difficultyId_idx" ON "Question"("difficultyId");

-- CreateIndex
CREATE INDEX "SectionConversionTable_skillId_idx" ON "SectionConversionTable"("skillId");

-- CreateIndex
CREATE INDEX "SpeakingPrompt_difficultyId_idx" ON "SpeakingPrompt"("difficultyId");

-- CreateIndex
CREATE INDEX "TestSection_skillId_idx" ON "TestSection"("skillId");

-- CreateIndex
CREATE INDEX "WritingPrompt_difficultyId_idx" ON "WritingPrompt"("difficultyId");

-- AddForeignKey
ALTER TABLE "Course" ADD CONSTRAINT "Course_skillId_fkey" FOREIGN KEY ("skillId") REFERENCES "Skill"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Course" ADD CONSTRAINT "Course_difficultyId_fkey" FOREIGN KEY ("difficultyId") REFERENCES "Difficulty"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Lesson" ADD CONSTRAINT "Lesson_typeId_fkey" FOREIGN KEY ("typeId") REFERENCES "LessonType"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Lesson" ADD CONSTRAINT "Lesson_skillId_fkey" FOREIGN KEY ("skillId") REFERENCES "Skill"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SpeakingPrompt" ADD CONSTRAINT "SpeakingPrompt_difficultyId_fkey" FOREIGN KEY ("difficultyId") REFERENCES "Difficulty"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WritingPrompt" ADD CONSTRAINT "WritingPrompt_difficultyId_fkey" FOREIGN KEY ("difficultyId") REFERENCES "Difficulty"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Exercise" ADD CONSTRAINT "Exercise_skillId_fkey" FOREIGN KEY ("skillId") REFERENCES "Skill"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Question" ADD CONSTRAINT "Question_difficultyId_fkey" FOREIGN KEY ("difficultyId") REFERENCES "Difficulty"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TestSection" ADD CONSTRAINT "TestSection_skillId_fkey" FOREIGN KEY ("skillId") REFERENCES "Skill"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SectionConversionTable" ADD CONSTRAINT "SectionConversionTable_skillId_fkey" FOREIGN KEY ("skillId") REFERENCES "Skill"("id") ON DELETE SET NULL ON UPDATE CASCADE;
