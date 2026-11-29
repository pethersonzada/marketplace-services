CREATE TABLE "AuthThrottle" (
  "key" CHAR(64) NOT NULL,
  "count" INTEGER NOT NULL,
  "windowStart" TIMESTAMPTZ(3) NOT NULL,
  "updatedAt" TIMESTAMPTZ(3) NOT NULL,
  CONSTRAINT "AuthThrottle_pkey" PRIMARY KEY ("key")
);
CREATE INDEX "AuthThrottle_updatedAt_idx" ON "AuthThrottle" ("updatedAt");
CREATE EXTENSION IF NOT EXISTS unaccent;
