import type { ListingAvailability } from "@prisma/client";
import { db } from "./db";

const photoInclude = { documents: { where: { mimeType: { startsWith: "image/" } }, orderBy: { createdAt: "asc" as const }, select: { id: true } } };

/** Homes shown on the public rentals site: published listings, available ones first. */
export async function publicListings(filter?: ListingAvailability | null) {
  const rows = await db.listing.findMany({
    where: { status: "PUBLISHED", ...(filter ? { availability: filter } : {}) },
    orderBy: [{ publishedAt: "desc" }],
    include: { unit: { include: { property: true } }, ...photoInclude },
  });
  const rank = { AVAILABLE: 0, COMING_SOON: 1, UNAVAILABLE: 2 } as const;
  return rows.sort((a, b) => rank[a.availability] - rank[b.availability]);
}

export async function publicListing(slug: string) {
  const l = await db.listing.findUnique({ where: { slug }, include: { unit: { include: { property: true } }, ...photoInclude } });
  return l && l.status === "PUBLISHED" ? l : null;
}

export const photoUrl = (docId: string) => `/api/listing-photo/${docId}`;
