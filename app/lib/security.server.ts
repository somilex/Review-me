import { sql } from "drizzle-orm";
import { db, schema } from "../db.server";

// Client IP as seen by Netlify (falls back to the proxy header locally).
export function clientIp(request: Request) {
  return (
    request.headers.get("x-nf-client-connection-ip") ||
    request.headers.get("x-forwarded-for")?.split(",")[0].trim() ||
    "local"
  );
}

// Fixed-window rate limit stored in the database, so it works across serverless instances.
// Returns true when the action is allowed.
export async function rateLimit(key: string, limit: number, windowSeconds: number) {
  const t = schema.rateLimits;
  const [row] = await db
    .insert(t)
    .values({ key, windowStart: new Date(), count: 1 })
    .onConflictDoUpdate({
      target: t.key,
      set: {
        count: sql`CASE WHEN ${t.windowStart} < now() - make_interval(secs => ${windowSeconds}) THEN 1 ELSE ${t.count} + 1 END`,
        windowStart: sql`CASE WHEN ${t.windowStart} < now() - make_interval(secs => ${windowSeconds}) THEN now() ELSE ${t.windowStart} END`,
      },
    })
    .returning({ count: t.count });
  return row.count <= limit;
}

// Only plain web links are allowed as a store website (blocks javascript: and other schemes).
export function safeWebsite(input: string | null | undefined) {
  const v = (input || "").trim();
  if (!v) return null;
  try {
    const u = new URL(/^https?:\/\//i.test(v) ? v : `https://${v}`);
    return u.protocol === "https:" || u.protocol === "http:" ? u.toString().slice(0, 300) : null;
  } catch {
    return null;
  }
}

export const DEMO_SLUG = "nordlys-coffee";
export const isDemo = (b: { slug: string }) => b.slug === DEMO_SLUG;
export const DEMO_MESSAGE = "This is the read-only demo store. Create your own free account to try changes.";
