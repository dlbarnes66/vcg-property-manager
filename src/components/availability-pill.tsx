import type { ListingAvailability } from "@prisma/client";
import { AVAILABILITY } from "@/lib/availability";
import { cn } from "@/lib/utils";

export function AvailabilityPill({ value, className }: { value: ListingAvailability; className?: string }) {
  const a = AVAILABILITY[value];
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ring-1", a.pill, className)}>
      <span className={cn("size-2 rounded-full", a.dot)} />
      {a.label}
    </span>
  );
}
