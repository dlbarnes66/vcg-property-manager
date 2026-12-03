-- CreateEnum
CREATE TYPE "ListingAvailability" AS ENUM ('AVAILABLE', 'COMING_SOON', 'UNAVAILABLE');

-- AlterTable
ALTER TABLE "Listing" ADD COLUMN     "availability" "ListingAvailability" NOT NULL DEFAULT 'AVAILABLE';

