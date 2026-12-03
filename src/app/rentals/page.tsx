import Link from "next/link";
import { BedDouble, Bath, CalendarDays, Check } from "lucide-react";
import { AvailabilityPill } from "@/components/availability-pill";
import { PublicShell } from "@/components/public-shell";
import { AVAILABILITY, AVAILABILITY_ORDER, isAvailability } from "@/lib/availability";
import { photoUrl, publicListings } from "@/lib/rentals";
import { cn, fmtDate, money, todayUTC } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata = { title: "Homes for rent", description: "Homes for rent from Venture Collective Group. Veterans and housing voucher holders welcome." };

export default async function RentalsPage({ searchParams }: { searchParams: Promise<{ show?: string }> }) {
  const { show } = await searchParams;
  const filter = isAvailability(show) ? show : null;
  const listings = await publicListings(filter);
  const today = todayUTC();
  return (
    <PublicShell>
      <h1 className="text-2xl font-semibold">Homes for rent</h1>
      <p className="mt-1 text-sm text-muted">Veterans and housing voucher holders welcome, including HUD-VASH.</p>
      <div className="mt-5 flex flex-wrap gap-2">
        <Link href="/rentals" className={cn("rounded-full px-3.5 py-1.5 text-sm ring-1", !filter ? "bg-navy text-white ring-navy" : "bg-white text-ink ring-line hover:bg-paper")}>All homes</Link>
        {AVAILABILITY_ORDER.map((a) => (
          <Link key={a} href={`/rentals?show=${a}`} className={cn("inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm ring-1", filter === a ? "bg-navy text-white ring-navy" : "bg-white text-ink ring-line hover:bg-paper")}>
            <span className={cn("size-2 rounded-full", AVAILABILITY[a].dot)} /> {AVAILABILITY[a].label}
          </Link>
        ))}
      </div>
      {listings.length === 0 ? (
        <p className="mt-12 text-center text-muted">{filter ? `No homes are marked "${AVAILABILITY[filter].label}" right now.` : "No homes are listed right now. Please check back soon."}</p>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
          {listings.map((l) => (
            <Link key={l.id} href={`/rentals/${l.slug}`} className={cn("group overflow-hidden rounded-xl border border-line bg-white transition-shadow hover:shadow-md", l.availability === "UNAVAILABLE" && "opacity-80")}>
              <div className="relative">
                {l.documents[0] ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={photoUrl(l.documents[0].id)} alt={l.headline} className="aspect-[4/3] w-full object-cover" />
                ) : (
                  <div className="flex aspect-[4/3] items-center justify-center bg-paper text-sm text-muted">Photos coming soon</div>
                )}
                <AvailabilityPill value={l.availability} className="absolute top-3 left-3 shadow-sm" />
                {l.documents.length > 1 && <span className="absolute right-3 bottom-3 rounded-full bg-black/60 px-2 py-0.5 text-xs text-white">{l.documents.length} photos</span>}
              </div>
              <div className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <h2 className="font-semibold group-hover:underline">{l.headline}</h2>
                  <span className="tabular shrink-0 font-semibold">{money(l.rent)}<span className="text-xs font-normal text-muted">/mo</span></span>
                </div>
                <p className="mt-0.5 text-sm text-muted">{l.unit.property.city}, {l.unit.property.state}</p>
                <div className="mt-3 flex flex-wrap gap-3 text-xs text-muted">
                  <span className="flex items-center gap-1"><BedDouble size={14} /> {l.unit.bedrooms} bd</span>
                  <span className="flex items-center gap-1"><Bath size={14} /> {l.unit.bathrooms} ba</span>
                  {l.availability !== "UNAVAILABLE" && (
                    <span className="flex items-center gap-1"><CalendarDays size={14} /> {l.availableDate && l.availableDate > today ? fmtDate(l.availableDate) : l.availability === "COMING_SOON" ? "Soon" : "Now"}</span>
                  )}
                  {l.acceptsVouchers && <span className="flex items-center gap-1 text-emerald-700"><Check size={14} /> Vouchers OK</span>}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </PublicShell>
  );
}
