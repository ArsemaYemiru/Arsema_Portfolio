-- CreateTable
CREATE TABLE "Portrait" (
    "id" TEXT NOT NULL DEFAULT 'portrait',
    "mimeType" TEXT NOT NULL,
    "size" INTEGER NOT NULL,
    "data" BYTEA NOT NULL,
    "alt" TEXT NOT NULL DEFAULT 'Portrait of Arsema Yemiru',
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Portrait_pkey" PRIMARY KEY ("id")
);
