import { Form, data, useNavigation } from "react-router";
import { addReview, findBusinessBySlug, findProduct, listProducts, listReviews } from "../lib/data.server";
import { Stars, Distribution } from "../components";
import { fmtDate, summarize } from "../lib/util";
import { clientIp, rateLimit, safeWebsite } from "../lib/security.server";
import type { Route } from "./+types/r.$slug";

export const meta = ({ data }: Route.MetaArgs) => [{ title: data ? `${data.business.name} reviews – Review Mi` : "Reviews" }];

export async function loader({ params, request }: Route.LoaderArgs) {
  const b = await findBusinessBySlug(params.slug);
  if (!b) throw data("Store not found", { status: 404 });
  const productId = new URL(request.url).searchParams.get("product");
  const products = (await listProducts(b.id)).map((p) => ({ id: p.id, name: p.name }));
  const reviews = (await listReviews(b.id, { status: "published", productId, limit: 100 })).map((r) => ({
    id: r.id, rating: r.rating, title: r.title, body: r.body, authorName: r.authorName,
    verified: r.verified, reply: r.reply, createdAt: r.createdAt, productName: r.productName,
  }));
  const business = { name: b.name, website: safeWebsite(b.website), brandColor: /^#[0-9a-f]{6}$/i.test(b.brandColor) ? b.brandColor : "#e8590c", products };
  return { business, reviews, summary: summarize(reviews), productId };
}

export async function action({ params, request }: Route.ActionArgs) {
  const business = await findBusinessBySlug(params.slug);
  if (!business) throw data("Store not found", { status: 404 });
  const f = await request.formData();
  if (f.get("website_url")) return { sent: true }; // honeypot for bots
  // At most 5 reviews per hour from one IP address to one store.
  if (!(await rateLimit(`review:${business.id}:${clientIp(request)}`, 5, 3600))) {
    return { error: "You have sent several reviews recently. Please try again later." };
  }
  const rating = Number(f.get("rating"));
  const title = String(f.get("title") || "").trim().slice(0, 120);
  const body = String(f.get("body") || "").trim().slice(0, 4000);
  const authorName = String(f.get("authorName") || "").trim().slice(0, 80);
  const authorEmail = String(f.get("authorEmail") || "").trim().toLowerCase().slice(0, 200);
  const productId = String(f.get("productId") || "") || null;
  if (!(rating >= 1 && rating <= 5)) return { error: "Please choose a star rating." };
  if (!title || !body || !authorName) return { error: "Please fill in all fields." };
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(authorEmail)) return { error: "Please enter a valid email." };
  const product = productId ? await findProduct(business.id, productId) : null;
  const status = business.autoPublish && rating >= business.minAutoStar ? "published" : "pending";
  await addReview({ businessId: business.id, productId: product?.id ?? null, rating, title, body, authorName, authorEmail, status });
  return { sent: true, published: status === "published" };
}

export default function PublicReviews({ loaderData, actionData }: Route.ComponentProps) {
  const { business, reviews, summary, productId } = loaderData;
  const busy = useNavigation().state === "submitting";
  const productName = business.products.find((p) => p.id === productId)?.name;
  return (
    <div style={{ ["--brand" as string]: business.brandColor }}>
      <div className="wrap">
        <header className="pub-head">
          <p className="meta" style={{ margin: 0 }}>Customer reviews</p>
          <h1>{business.name}{productName ? ` · ${productName}` : ""}</h1>
          {business.website && <a href={business.website} rel="noopener noreferrer nofollow">{business.website.replace(/^https?:\/\//, "")}</a>}
        </header>
        <div className="pub-grid">
          <aside className="pub-sum">
            <div className="card">
              <div className="big-avg num">{summary.count ? summary.avg.toFixed(1) : "–"}</div>
              <Stars value={summary.avg} size={22} />
              <p className="meta">{summary.count} review{summary.count === 1 ? "" : "s"}</p>
              <Distribution dist={summary.dist} count={summary.count} />
              <a className="btn brand" href="#write" style={{ width: "100%", marginTop: 18 }}>Write a review</a>
            </div>
          </aside>
          <section>
            {reviews.length === 0 && <div className="card muted center">No reviews yet. Be the first.</div>}
            {reviews.map((r) => (
              <article className="review" key={r.id}>
                <div className="review-head">
                  <div><Stars value={r.rating} size={16} /> {r.verified && <span className="pill verified">Verified buyer</span>}</div>
                  <span className="meta">{fmtDate(r.createdAt)}</span>
                </div>
                <h3>{r.title}</h3>
                <p style={{ margin: "0 0 6px" }}>{r.body}</p>
                <div className="meta">{r.authorName}{r.productName ? ` · ${r.productName}` : ""}</div>
                {r.reply && <div className="reply"><b>{business.name} replied:</b> {r.reply}</div>}
              </article>
            ))}
            <div id="write" className="card" style={{ marginTop: 28 }}>
              <h2>Write a review</h2>
              {actionData && "sent" in actionData ? (
                <div className="success">Thank you! {actionData.published ? "Your review is live." : "Your review will appear once the store has approved it."}</div>
              ) : (
                <Form method="post" action={`?${productId ? `product=${productId}` : ""}#write`}>
                  {actionData && "error" in actionData && <div className="error">{actionData.error}</div>}
                  <fieldset style={{ border: 0, padding: 0, margin: "0 0 14px" }}>
                    <legend style={{ fontWeight: 500 }}>Your rating</legend>
                    <div className="star-pick">
                      {[5, 4, 3, 2, 1].map((n) => (
                        <span key={n} style={{ display: "contents" }}>
                          <input type="radio" name="rating" id={`star-${n}`} value={n} required />
                          <label htmlFor={`star-${n}`} title={`${n} star${n > 1 ? "s" : ""}`}>★</label>
                        </span>
                      ))}
                    </div>
                  </fieldset>
                  {business.products.length > 0 && (
                    <label>Product
                      <select name="productId" id="productId" defaultValue={productId ?? ""}>
                        <option value="">The store in general</option>
                        {business.products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                      </select>
                    </label>
                  )}
                  <label>Title<input name="title" id="title" maxLength={120} required placeholder="Sum it up in a few words" /></label>
                  <label>Your review<textarea name="body" id="body" maxLength={4000} required /></label>
                  <div className="two" style={{ gap: 14 }}>
                    <label>Name shown<input name="authorName" id="authorName" autoComplete="name" required /></label>
                    <label>Email (not shown)<input name="authorEmail" id="authorEmail" type="email" autoComplete="email" required /></label>
                  </div>
                  <input name="website_url" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: "absolute", left: -9999 }} />
                  <p className="meta">Your email is only shared with {business.name} and is never shown publicly. The store can delete your review on request.</p>
                  <button className="btn brand" disabled={busy}>{busy ? "Sending…" : "Submit review"}</button>
                </Form>
              )}
            </div>
          </section>
        </div>
        <p className="powered">Reviews collected with <a href="/">Review Mi</a></p>
      </div>
    </div>
  );
}
