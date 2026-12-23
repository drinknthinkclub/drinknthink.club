ALTER TABLE "Event" DROP CONSTRAINT IF EXISTS "event_status_valid";
ALTER TABLE "Event" ADD CONSTRAINT "event_status_valid"
  CHECK ("status" IN ('DRAFT', 'COMING_SOON', 'PUBLISHED', 'CANCELLED'));
