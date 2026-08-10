-- CreateEnum
CREATE TYPE "CompetitionStatus" AS ENUM ('OPEN', 'LIVE', 'FINISHED');

-- CreateTable
CREATE TABLE "Competition" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "game" TEXT NOT NULL,
    "format" TEXT NOT NULL,
    "prize" DECIMAL(10,2) NOT NULL,
    "entryFee" DECIMAL(10,2) NOT NULL,
    "maxPlayers" INTEGER NOT NULL DEFAULT 16,
    "players" INTEGER NOT NULL DEFAULT 0,
    "startsAt" TIMESTAMP(3) NOT NULL,
    "status" "CompetitionStatus" NOT NULL DEFAULT 'OPEN',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Competition_pkey" PRIMARY KEY ("id")
);
