-- CreateTable
CREATE TABLE "Season" (
    "number" INTEGER NOT NULL,
    "name" TEXT NOT NULL,
    "endedAt" DATE NOT NULL,
    "leaderboards" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Season_pkey" PRIMARY KEY ("number")
);
