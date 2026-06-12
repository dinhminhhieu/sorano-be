/*
  Warnings:

  - You are about to drop the column `examples` on the `GrammarLesson` table. All the data in the column will be lost.
  - You are about to drop the column `formula` on the `GrammarLesson` table. All the data in the column will be lost.
  - You are about to drop the column `topicId` on the `GrammarLesson` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE "GrammarLesson" DROP CONSTRAINT "GrammarLesson_topicId_fkey";

-- DropIndex
DROP INDEX "GrammarLesson_topicId_idx";

-- AlterTable
ALTER TABLE "GrammarLesson" DROP COLUMN "examples",
DROP COLUMN "formula",
DROP COLUMN "topicId";
