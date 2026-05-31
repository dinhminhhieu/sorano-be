-- AlterTable
ALTER TABLE "Test" ADD COLUMN     "scoringConfig" JSONB,
ADD COLUMN     "shuffleQuestions" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "TestSection" ADD COLUMN     "shuffleQuestions" BOOLEAN NOT NULL DEFAULT false;
