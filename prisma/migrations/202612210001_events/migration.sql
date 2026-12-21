-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateTable
CREATE TABLE "Event" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "summary" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "coverUrl" TEXT NOT NULL,
    "coverAlt" TEXT NOT NULL,
    "eventType" TEXT NOT NULL,
    "amenities" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "capacity" INTEGER NOT NULL,
    "pricePaise" INTEGER NOT NULL,
    "startsAt" TIMESTAMP(3) NOT NULL,
    "endsAt" TIMESTAMP(3) NOT NULL,
    "timezone" TEXT NOT NULL DEFAULT 'Asia/Kolkata',
    "venue" TEXT NOT NULL,
    "address" TEXT NOT NULL,
    "mapsUrl" TEXT,
    "speaker" TEXT,
    "speakerBio" TEXT,
    "inclusions" TEXT,
    "bookingTerms" TEXT,
    "ageRestriction" TEXT,
    "status" TEXT NOT NULL DEFAULT 'DRAFT',
    "soldOut" BOOLEAN NOT NULL DEFAULT false,
    "bookingMode" TEXT NOT NULL DEFAULT 'EXTERNAL',
    "bookingUrl" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Event_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Event_status_startsAt_idx" ON "Event"("status", "startsAt");


-- Events are accessed only through the authorized server and filtered public queries.
ALTER TABLE "Event" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Event" ADD CONSTRAINT "event_capacity_positive" CHECK ("capacity" > 0);
ALTER TABLE "Event" ADD CONSTRAINT "event_price_nonnegative" CHECK ("pricePaise" >= 0);
ALTER TABLE "Event" ADD CONSTRAINT "event_date_order" CHECK ("endsAt" > "startsAt");
ALTER TABLE "Event" ADD CONSTRAINT "event_status_valid" CHECK ("status" IN ('DRAFT', 'PUBLISHED', 'CANCELLED'));
ALTER TABLE "Event" ADD CONSTRAINT "event_booking_mode_valid" CHECK ("bookingMode" IN ('EXTERNAL', 'INTERNAL'));
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('event-covers', 'event-covers', true, 4194304, ARRAY['image/jpeg', 'image/png', 'image/webp'])
ON CONFLICT (id) DO NOTHING;
