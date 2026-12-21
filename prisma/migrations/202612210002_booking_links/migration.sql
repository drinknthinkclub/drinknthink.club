ALTER TABLE "Event" ADD COLUMN "bookingLinks" JSONB NOT NULL DEFAULT '[]';
UPDATE "Event" SET "bookingLinks" = jsonb_build_array(jsonb_build_object('label', 'Book tickets', 'url', "bookingUrl")) WHERE "bookingUrl" IS NOT NULL AND "bookingUrl" <> '';
