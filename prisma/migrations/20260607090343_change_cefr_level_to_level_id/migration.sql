/*
  Warnings:

  - You are about to drop the column `cefrLevel` on the `Vocabulary` table. All the data in the column will be lost.

*/
-- DropIndex
DROP INDEX "Vocabulary_cefrLevel_idx";

-- AlterTable
ALTER TABLE "Vocabulary" ADD COLUMN     "levelId" TEXT;

-- Migrate data
UPDATE "Vocabulary" v
SET "levelId" = l.id
FROM "Level" l
WHERE v."cefrLevel" = l."cefrLevel";

-- AlterTable
ALTER TABLE "Vocabulary" DROP COLUMN "cefrLevel";

-- CreateIndex
CREATE INDEX "Vocabulary_levelId_idx" ON "Vocabulary"("levelId");

-- AddForeignKey
ALTER TABLE "Vocabulary" ADD CONSTRAINT "Vocabulary_levelId_fkey" FOREIGN KEY ("levelId") REFERENCES "Level"("id") ON DELETE SET NULL ON UPDATE CASCADE;
