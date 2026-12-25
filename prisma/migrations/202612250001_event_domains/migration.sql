CREATE TABLE "Domain" (
  "id" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "slug" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "Domain_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "Domain_name_key" ON "Domain"("name");
CREATE UNIQUE INDEX "Domain_slug_key" ON "Domain"("slug");
ALTER TABLE "Domain" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Event" ADD COLUMN "domainId" TEXT;
CREATE INDEX "Event_domainId_status_startsAt_idx" ON "Event"("domainId", "status", "startsAt");
ALTER TABLE "Event" ADD CONSTRAINT "Event_domainId_fkey" FOREIGN KEY ("domainId") REFERENCES "Domain"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
INSERT INTO "Domain" ("id", "name", "slug") VALUES
('d0000000-0000-4000-8000-000000000001', 'Philosophy', 'philosophy'),
('d0000000-0000-4000-8000-000000000002', 'Psychology', 'psychology'),
('d0000000-0000-4000-8000-000000000003', 'Dating & Relationships', 'dating-relationships'),
('d0000000-0000-4000-8000-000000000004', 'Astrophysics', 'astrophysics'),
('d0000000-0000-4000-8000-000000000005', 'Finance', 'finance'),
('d0000000-0000-4000-8000-000000000006', 'Numerology', 'numerology');
