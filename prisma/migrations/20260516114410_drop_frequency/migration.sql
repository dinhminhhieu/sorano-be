/*
  Warnings:

  - You are about to drop the column `color` on the `Level` table. All the data in the column will be lost.
  - You are about to drop the column `iconUrl` on the `Level` table. All the data in the column will be lost.
  - You are about to drop the column `color` on the `Topic` table. All the data in the column will be lost.
  - You are about to drop the column `iconUrl` on the `Topic` table. All the data in the column will be lost.
  - You are about to drop the column `frequency` on the `Vocabulary` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Level" DROP COLUMN "color",
DROP COLUMN "iconUrl";

-- AlterTable
ALTER TABLE "Topic" DROP COLUMN "color",
DROP COLUMN "iconUrl";

-- AlterTable
ALTER TABLE "Vocabulary" DROP COLUMN "frequency";
