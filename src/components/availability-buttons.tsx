"use client";

import { useState, useTransition } from "react";
import type { ListingAvailability } from "@prisma/client";
import { setListingAvailability } from "@/app/(app)/leasing/actions";
import { AVAILABILITY, AVAILABILITY_ORDER } from "@/lib/availability";
import { cn } from "@/lib/utils";

/** The three color-coded status buttons on a listing. */
export function AvailabilityButtons({ id, value }: { id: string; value: ListingAvailability }) {
  const [current, setCurrent] = useState(value);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();
  const pick = (a: ListingAvailability) =>
    start(async () => {
      const r = await setListingAvailability(id, a, null);
      if (r?.error) setMsg({ ok: false, text: r.error });
      else {
        setCurrent(a);
        setMsg({ ok: true, text: r?.message ?? "Saved" });
      }
    });
  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Availability">
        {AVAILABILITY_ORDER.map((a) => (
          <button key={a} type="button" role="radio" aria-checked={current === a} disabled={pending} onClick={() => pick(a)}
            className={cn("inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm ring-1 transition", AVAILABILITY[a].pill, current === a ? "font-semibold ring-2" : "opacity-55 hover:opacity-100")}>
            <span className={cn("size-2 rounded-full", AVAILABILITY[a].dot)} /> {AVAILABILITY[a].label}
          </button>
        ))}
      </div>
      {msg && <p className={cn("text-sm", msg.ok ? "text-emerald-700" : "text-red-700")}>{msg.text}</p>}
    </div>
  );
}
