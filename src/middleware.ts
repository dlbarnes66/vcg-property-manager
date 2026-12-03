import { NextResponse, type NextFetchEvent, type NextRequest } from "next/server";
import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";

// Stripe and Twilio call their webhooks directly (verified by signature, not by a Clerk session).
// The calendar feed is protected by its own secret token so calendar apps can subscribe.
const isPublic = createRouteMatcher([
  "/sign-in(.*)",
  "/sign-up(.*)",
  "/not-authorized",
  "/api/stripe/webhook",
  "/api/twilio/(.*)",
  "/api/calendar/feed",
  "/api/health", // yes/no diagnostics only, no secret values
  "/s/(.*)", // private signing links (the token is the key)
  "/api/sign/(.*)", // checks the signer's token or session itself
  // Public rentals pages and application form
  "/rentals(.*)",
  "/apply(.*)",
  "/api/listing-photo/(.*)",
  // Scheduler (protected by CRON_SECRET)
  "/api/cron/(.*)",
]);

// Optional public rentals subdomain (e.g. rentals.vcgnow.com). It shows only the listings,
// each home's page, and the application form; everything else on it goes back to the listings.
const RENTALS_HOST = process.env.RENTALS_HOST?.trim().toLowerCase() || null;
const RENTALS_PATHS = /^\/(rentals|apply|api\/listing-photo)(\/|$)/;

const withPath = (req: NextRequest) => {
  // Expose the current path to server components (used to revalidate after uploads)
  const headers = new Headers(req.headers);
  headers.set("x-pathname", req.nextUrl.pathname);
  return headers;
};

const app = clerkMiddleware(async (auth, req) => {
  if (!isPublic(req)) await auth.protect();
  return NextResponse.next({ request: { headers: withPath(req) } });
});

export default function middleware(req: NextRequest, ev: NextFetchEvent) {
  const host = (req.headers.get("x-forwarded-host") ?? req.headers.get("host") ?? "").split(":")[0].toLowerCase();
  if (RENTALS_HOST && host === RENTALS_HOST) {
    // Public rentals site: no sign-in involved at all.
    const path = req.nextUrl.pathname;
    if (path === "/") {
      const url = req.nextUrl.clone();
      url.pathname = "/rentals";
      return NextResponse.rewrite(url, { request: { headers: withPath(req) } });
    }
    if (!RENTALS_PATHS.test(path)) return NextResponse.redirect(`${req.nextUrl.protocol}//${req.headers.get("x-forwarded-host") ?? req.headers.get("host")}/`);
    return NextResponse.next({ request: { headers: withPath(req) } });
  }
  return app(req, ev);
}

export const config = {
  matcher: ["/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)", "/(api|trpc)(.*)"],
};
