import Link from "next/link";
import { notFound } from "next/navigation";
import { BedDouble, Bath, CalendarDays, Check, MapPin, Ruler } from "lucide-react";
import { AvailabilityPill } from "@/components/availability-pill";
import { PhotoGallery } from "@/components/photo-gallery";
import { PublicShell } from "@/components/public-shell";
import { AVAILABILITY } from "@/lib/availability";
import { photoUrl, publicListing } from "@/lib/rentals";
import { fmtDate, money, todayUTC } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const l = await publicListing((await params).slug);
  if (!l) return { title: "Home not found" };
  const p = l.unit.property;
  const description = `${money(l.rent)}/mo · ${l.unit.bedrooms} bd, ${l.unit.bathrooms} ba · ${p.city}, ${p.state} · ${AVAILABILITY[l.availability].label}`;
  // Link previews (Facebook, texts) show the first photo.
  return { title: l.headline, description, openGraph: { title: l.headline, description, images: l.documents[0] ? [photoUrl(l.documents[0].id)] : [] } };
}

export default async function HomePage({ params }: { params: Promise<{ slug: string }> }) {
  const l = await publicListing((await params).slug);
  if (!l) notFound();
  const p = l.unit.property;
  const today = todayUTC();
  const a = AVAILABILITY[l.availability];
  const map = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${p.street}, ${p.city}, ${p.state} ${p.zip}`)}`;

  return (
    <PublicShell>
      <Link href="/rentals" className="text-xs text-muted hover:text-ink">← All homes</Link>
      <div className="mt-3 grid grid-cols-1 gap-8 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <PhotoGallery photos={l.documents.map((d) => photoUrl(d.id))} alt={l.headline} />
        </div>
        <div className="flex flex-col gap-4 lg:col-span-2">
          <AvailabilityPill value={l.availability} className="self-start text-sm" />
          <div>
            <h1 className="text-2xl font-semibold">{l.headline}</h1>
            <a href={map} target="_blank" rel="noreferrer" className="mt-1 inline-flex items-center gap-1 text-sm text-muted hover:text-ink"><MapPin size={14} /> {p.street}, {p.city}, {p.state} {p.zip}</a>
          </div>
          <div>
            <div className="tabular text-3xl font-semibold">{money(l.rent)}<span className="text-base font-normal text-muted">/month</span></div>
            {l.deposit > 0 && <div className="text-sm text-muted">{money(l.deposit)} security deposit</div>}
          </div>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <span className="flex items-center gap-1.5"><BedDouble size={16} /> {l.unit.bedrooms} bedroom{l.unit.bedrooms === 1 ? "" : "s"}</span>
            <span className="flex items-center gap-1.5"><Bath size={16} /> {l.unit.bathrooms} bath</span>
            {l.unit.sqft && <span className="flex items-center gap-1.5"><Ruler size={16} /> {l.unit.sqft} sq ft</span>}
            {l.availability !== "UNAVAILABLE" && (
              <span className="flex items-center gap-1.5"><CalendarDays size={16} /> {l.availableDate && l.availableDate > today ? `From ${fmtDate(l.availableDate)}` : l.availability === "COMING_SOON" ? "Move-in date coming soon" : "Move in now"}</span>
            )}
          </div>
          {l.acceptsVouchers && <p className="flex items-center gap-1.5 text-sm font-medium text-emerald-700"><Check size={16} /> Housing vouchers welcome, including HUD-VASH</p>}
          {a.canApply ? (
            <Link href={`/apply/${l.slug}`} className="rounded-lg bg-navy px-5 py-3 text-center font-semibold text-white hover:bg-navy-600">
              {l.availability === "COMING_SOON" ? "Apply early" : "Apply now"}
            </Link>
          ) : (
            <div className="rounded-lg bg-paper px-5 py-3 text-center text-sm text-muted">This home isn&apos;t taking applications right now. <Link href="/rentals?show=AVAILABLE" className="font-medium text-navy underline">See available homes</Link></div>
          )}
          <p className="text-xs text-muted">Applying is free and takes about 10 minutes.</p>
        </div>
      </div>

      {l.description && (
        <section className="mt-10">
          <h2 className="text-lg font-semibold">About this home</h2>
          <p className="mt-2 text-sm leading-relaxed whitespace-pre-wrap">{l.description}</p>
        </section>
      )}
      {(l.utilitiesIncluded || l.petPolicy) && (
        <dl className="mt-6 grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
          {l.utilitiesIncluded && <div><dt className="font-semibold">Utilities included</dt><dd className="text-muted">{l.utilitiesIncluded}</dd></div>}
          {l.petPolicy && <div><dt className="font-semibold">Pets</dt><dd className="text-muted">{l.petPolicy}</dd></div>}
        </dl>
      )}
    </PublicShell>
  );
}
