-- AlterTable
ALTER TABLE "Visit" ADD COLUMN     "country" TEXT,
ADD COLUMN     "device" TEXT,
ADD COLUMN     "lastAt" TIMESTAMP(3),
ADD COLUMN     "ref" TEXT,
ADD COLUMN     "source" TEXT;

-- CreateIndex
CREATE INDEX "Visit_lastAt_idx" ON "Visit"("lastAt");

