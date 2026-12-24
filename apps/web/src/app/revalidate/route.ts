import { timingSafeEqual } from "node:crypto";
import { revalidateTag } from "next/cache";
import { PORTFOLIO_TAG } from "@/lib/api";

function matches(given: string | null, expected: string | undefined): boolean {
  if (!given || !expected) return false;
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

/** Called by the API after an admin change so the public page shows it on the next visit. */
export async function POST(request: Request) {
  if (!matches(request.headers.get("x-revalidate-secret"), process.env.REVALIDATE_SECRET)) {
    return Response.json({ revalidated: false }, { status: 401 });
  }
  revalidateTag(PORTFOLIO_TAG, { expire: 0 });
  return Response.json({ revalidated: true });
}
