import { findBusinessBySlug, listReviews } from "../lib/data.server";
import { summarize } from "../lib/util";
import type { Route } from "./+types/api.$slug.reviews";

const cors = { "Access-Control-Allow-Origin": "*", "Cache-Control": "public, max-age=60" };

// Public JSON feed used by widget.js (and later by the Shopify theme extension).
export async function loader({ params, request }: Route.LoaderArgs) {
  const business = await findBusinessBySlug(params.slug);
  if (!business) return Response.json({ error: "not found" }, { status: 404, headers: cors });
  const productId = new URL(request.url).searchParams.get("product");
  const reviews = (await listReviews(business.id, { status: "published", productId, limit: 50 })).map((r) => ({
    rating: r.rating, title: r.title, body: r.body, authorName: r.authorName, verified: r.verified, reply: r.reply, createdAt: r.createdAt,
  }));
  const { avg, count } = summarize(reviews);
  return Response.json(
    { store: { name: business.name, slug: business.slug, color: /^#[0-9a-f]{6}$/i.test(business.brandColor) ? business.brandColor : "#e8590c" }, average: Number(avg.toFixed(2)), count, reviews },
    { headers: cors },
  );
}
