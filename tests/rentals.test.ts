// Public rentals site: availability status, ordering, filtering, and blocking applications.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { db } from "../src/lib/db";
import { ApplicationError, submitApplication, type ApplicationInput } from "../src/lib/leasing";
import { publicListing, publicListings } from "../src/lib/rentals";

const ctx: Record<string, string> = {};
const app = (email: string): ApplicationInput => ({
  firstName: "Ana", lastName: "Applicant", email, phone: "251-555-0100", isVeteran: true, householdSize: 1, desiredMoveIn: null, currentAddress: null,
  currentLandlord: null, currentLandlordPhone: null, monthlyIncome: null, incomeSource: null, employer: null, hasVoucher: true, voucherType: "HUD-VASH",
  housingAuthorityName: null, caseManagerName: null, caseManagerPhone: null, caseManagerEmail: null, pets: null, additionalInfo: null, consent: true,
});

before(async () => {
  const p = await db.property.create({ data: { name: "__rentals test", street: "1 Main", city: "Raleigh", state: "NC", zip: "27601" } });
  const mk = (label: string, availability: "AVAILABLE" | "COMING_SOON" | "UNAVAILABLE", status: "PUBLISHED" | "DRAFT" = "PUBLISHED", ago = 0) =>
    db.unit.create({ data: { propertyId: p.id, label } }).then((u) =>
      db.listing.create({ data: { unitId: u.id, slug: `__r-${label}`, headline: `__Home ${label}`, rent: 100000, status, availability, publishedAt: new Date(Date.now() - ago) } }));
  const [a, soon, gone, draft] = await Promise.all([mk("a", "AVAILABLE", "PUBLISHED", 5000), mk("soon", "COMING_SOON", "PUBLISHED", 0), mk("gone", "UNAVAILABLE", "PUBLISHED", 1), mk("draft", "AVAILABLE", "DRAFT")]);
  Object.assign(ctx, { property: p.id, a: a.slug, soon: soon.slug, gone: gone.slug, draft: draft.slug });
});

after(async () => {
  await db.task.deleteMany({ where: { propertyId: ctx.property } });
  await db.property.delete({ where: { id: ctx.property } });
  await db.$disconnect();
});

test("public list: published homes only, available first, filterable by status", async () => {
  const mine = (await publicListings()).filter((l) => l.slug.startsWith("__r-")).map((l) => l.slug);
  assert.deepEqual(mine, [ctx.a, ctx.soon, ctx.gone], "available, then soon, then unavailable; drafts hidden");
  assert.deepEqual((await publicListings("COMING_SOON")).filter((l) => l.slug.startsWith("__r-")).map((l) => l.slug), [ctx.soon]);
  assert.equal(await publicListing(ctx.draft), null);
  assert.equal((await publicListing(ctx.gone))?.availability, "UNAVAILABLE", "unavailable homes are still shown");
});

test("applications: allowed for available and coming soon, refused for unavailable", async () => {
  assert.ok(await submitApplication(ctx.a, app("ana1@example.org")));
  assert.ok(await submitApplication(ctx.soon, app("ana2@example.org")));
  await assert.rejects(submitApplication(ctx.gone, app("ana3@example.org")), (e) => e instanceof ApplicationError && /no longer accepting/.test(e.message));
  await assert.rejects(submitApplication(ctx.draft, app("ana4@example.org")), ApplicationError);
});
