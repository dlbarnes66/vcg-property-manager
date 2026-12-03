import type { ListingAvailability } from "@prisma/client";

/** Public label and light color for each availability, used on the rentals site and in Leasing. */
export const AVAILABILITY: Record<ListingAvailability, { label: string; pill: string; dot: string; canApply: boolean }> = {
  AVAILABLE: { label: "Available", pill: "bg-emerald-50 text-emerald-800 ring-emerald-200", dot: "bg-emerald-500", canApply: true },
  COMING_SOON: { label: "Available soon", pill: "bg-amber-50 text-amber-800 ring-amber-200", dot: "bg-amber-500", canApply: true },
  UNAVAILABLE: { label: "Unavailable", pill: "bg-rose-50 text-rose-800 ring-rose-200", dot: "bg-rose-500", canApply: false },
};
export const AVAILABILITY_ORDER: ListingAvailability[] = ["AVAILABLE", "COMING_SOON", "UNAVAILABLE"];
export const isAvailability = (v: unknown): v is ListingAvailability => typeof v === "string" && v in AVAILABILITY;
