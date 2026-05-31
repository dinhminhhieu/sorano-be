/*
  Warnings:

  - You are about to drop the column `gems` on the `UserStats` table. All the data in the column will be lost.
  - You are about to drop the column `hearts` on the `UserStats` table. All the data in the column will be lost.
  - You are about to drop the column `heartsRefillAt` on the `UserStats` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Test" ADD COLUMN     "unlockCost" INTEGER;

-- AlterTable
ALTER TABLE "UserStats" DROP COLUMN "gems",
DROP COLUMN "hearts",
DROP COLUMN "heartsRefillAt",
ADD COLUMN     "spendableXp" INTEGER NOT NULL DEFAULT 0;

-- CreateTable
CREATE TABLE "XPRedemption" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "xpSpent" INTEGER NOT NULL,
    "coinsGained" INTEGER NOT NULL,
    "rate" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "XPRedemption_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CoinTransaction" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "amount" INTEGER NOT NULL,
    "reason" TEXT NOT NULL,
    "refId" TEXT,
    "balance" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CoinTransaction_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TestUnlock" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "testId" TEXT NOT NULL,
    "coinSpent" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TestUnlock_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "XPRedemption_userId_createdAt_idx" ON "XPRedemption"("userId", "createdAt");

-- CreateIndex
CREATE INDEX "CoinTransaction_userId_createdAt_idx" ON "CoinTransaction"("userId", "createdAt");

-- CreateIndex
CREATE INDEX "TestUnlock_userId_idx" ON "TestUnlock"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "TestUnlock_userId_testId_key" ON "TestUnlock"("userId", "testId");

-- AddForeignKey
ALTER TABLE "XPRedemption" ADD CONSTRAINT "XPRedemption_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CoinTransaction" ADD CONSTRAINT "CoinTransaction_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TestUnlock" ADD CONSTRAINT "TestUnlock_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TestUnlock" ADD CONSTRAINT "TestUnlock_testId_fkey" FOREIGN KEY ("testId") REFERENCES "Test"("id") ON DELETE CASCADE ON UPDATE CASCADE;
