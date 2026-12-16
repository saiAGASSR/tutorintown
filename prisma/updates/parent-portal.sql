-- Apply once to a reviewed copy of the existing schema before deploying the portal.
BEGIN;
ALTER TYPE "OtpPurpose" ADD VALUE IF NOT EXISTS 'PARENT_LOGIN' BEFORE 'PARENT_LEAD';
CREATE TABLE "ParentSession" (
  "tokenHash" TEXT PRIMARY KEY,
  "parentId" TEXT NOT NULL REFERENCES "ParentProfile"("id") ON UPDATE CASCADE ON DELETE CASCADE,
  "expiresAt" TIMESTAMP(3) NOT NULL
);
CREATE INDEX "ParentSession_parentId_idx" ON "ParentSession"("parentId");
CREATE INDEX "ParentSession_expiresAt_idx" ON "ParentSession"("expiresAt");
ALTER TABLE "Match"
  ADD COLUMN "demoAt" TIMESTAMP(3),
  ADD COLUMN "parentQuote" TEXT,
  ADD COLUMN "confirmedAt" TIMESTAMP(3),
  ADD COLUMN "sharePhoto" BOOLEAN NOT NULL DEFAULT false;
COMMIT;
