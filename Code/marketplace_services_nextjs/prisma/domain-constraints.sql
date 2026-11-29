-- Restrições de domínio que o Prisma Schema não expressa diretamente.
ALTER TABLE "User" ADD CONSTRAINT "user_email_normalized" CHECK ("email" = lower(btrim("email")));
ALTER TABLE "Service" ADD CONSTRAINT "service_price_positive" CHECK ("priceCents" > 0);
ALTER TABLE "Service" ADD CONSTRAINT "service_duration_positive" CHECK ("durationMinutes" > 0);
ALTER TABLE "Quote" ADD CONSTRAINT "quote_price_positive" CHECK ("priceCents" > 0);
ALTER TABLE "Review" ADD CONSTRAINT "review_rating_range" CHECK ("rating" BETWEEN 1 AND 5);
ALTER TABLE "Booking" ADD CONSTRAINT "booking_period_valid" CHECK ("endsAt" > "startsAt");

-- Uma solicitação aceita somente uma proposta.
CREATE UNIQUE INDEX "quote_one_accepted_per_request"
ON "Quote" ("requestId") WHERE "status" = 'ACCEPTED';

-- Intervalos semiabertos: reservas consecutivas são permitidas.
CREATE EXTENSION IF NOT EXISTS btree_gist;
ALTER TABLE "Booking" ADD CONSTRAINT "booking_no_provider_overlap"
EXCLUDE USING gist (
  "providerId" WITH =,
  tstzrange("startsAt", "endsAt", '[)') WITH &&
) WHERE ("status" = 'ACTIVE');
