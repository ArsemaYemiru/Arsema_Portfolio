-- CreateTable
CREATE TABLE "Visit" (
    "day" TEXT NOT NULL,
    "visitorId" TEXT NOT NULL,
    "views" INTEGER NOT NULL DEFAULT 1,

    CONSTRAINT "Visit_pkey" PRIMARY KEY ("day","visitorId")
);

-- CreateIndex
CREATE INDEX "Visit_visitorId_idx" ON "Visit"("visitorId");

