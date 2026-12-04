import { Form, useSearchParams } from "react-router";
import { deleteReview, listReviews, updateReview } from "../lib/data.server";
import { Stars, Distribution } from "../components";
import { requireBusiness } from "../lib/auth.server";
import { fmtDate, summarize } from "../lib/util";
import { DEMO_MESSAGE, isDemo } from "../lib/security.server";
import type { Route } from "./+types/dashboard._index";

export const meta = () => [{ title: "Reviews – Review Mi" }];
const FILTERS = ["all", "pending", "published", "hidden"] as const;

export async function loader({ request }: Route.LoaderArgs) {
  const { business } = await requireBusiness(request);
  const url = new URL(request.url);
  const status = url.searchParams.get("status") || "all";
  const all = await listReviews(business.id);
  const published = all.filter((r) => r.status === "published");
  const counts = Object.fromEntries(FILTERS.map((f) => [f, f === "all" ? all.length : all.filter((r) => r.status === f).length]));
  return {
    slug: business.slug,
    reviews: status === "all" ? all : all.filter((r) => r.status === status),
    counts,
    summary: summarize(published),
    status,
  };
}

export async function action({ request }: Route.ActionArgs) {
  const { business } = await requireBusiness(request);
  if (isDemo(business)) return { error: DEMO_MESSAGE };
  const f = await request.formData();
  const id = String(f.get("id"));
  const intent = f.get("intent");
  if (intent === "delete") await deleteReview(business.id, id);
  else if (intent === "reply") await updateReview(business.id, id, { reply: String(f.get("reply") || "").trim().slice(0, 1000) || null });
  else if (intent === "publish" || intent === "hide") await updateReview(business.id, id, { status: intent === "publish" ? "published" : "hidden" });
  return null;
}

export default function Reviews({ loaderData, actionData }: Route.ComponentProps) {
  const { reviews, counts, summary, status, slug } = loaderData;
  const [params] = useSearchParams();
  return (
    <>
      {params.get("welcome") && (
        <div className="success">Your account is ready. Go to <a href="/dashboard/collect">Collect &amp; display</a> to get your review link and widget code.</div>
      )}
      <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
        <h1 style={{ fontSize: 36, margin: 0 }}>Reviews</h1>
        <a className="btn ghost sm" href={`/r/${slug}`} target="_blank" rel="noreferrer">View public page ↗</a>
      </div>
      {actionData?.error && <div className="error" style={{ marginTop: 14 }}>{actionData.error}</div>}
      <div className="kpis">
        <div className="kpi"><b className="num">{summary.count ? summary.avg.toFixed(1) : "–"}</b><Stars value={summary.avg} size={15} /> <span>average</span></div>
        <div className="kpi"><b className="num">{summary.count}</b><span>published</span></div>
        <div className="kpi"><b className="num">{counts.pending}</b><span>waiting for approval</span></div>
        <div className="kpi"><Distribution dist={summary.dist} count={summary.count} /></div>
      </div>
      <div className="tabs">
        {FILTERS.map((f) => (
          <a key={f} href={`?status=${f}`} className={status === f ? "on" : ""}>{f[0].toUpperCase() + f.slice(1)} ({counts[f]})</a>
        ))}
      </div>
      {reviews.length === 0 && (
        <div className="card center muted">No reviews here yet. Share your review link from <a href="/dashboard/collect">Collect &amp; display</a>.</div>
      )}
      {reviews.map((r) => (
        <article className="review" key={r.id}>
          <div className="review-head">
            <div>
              <Stars value={r.rating} size={16} />{" "}
              <span className={`pill ${r.status}`}>{r.status}</span>{" "}
              {r.verified && <span className="pill verified">Verified buyer</span>}
            </div>
            <span className="meta">{fmtDate(r.createdAt)}</span>
          </div>
          <h3>{r.title}</h3>
          <p style={{ margin: "0 0 6px" }}>{r.body}</p>
          <div className="meta">{r.authorName} · {r.authorEmail}{r.productName ? ` · ${r.productName}` : ""}</div>
          {r.reply && <div className="reply"><b>Your reply:</b> {r.reply}</div>}
          <div className="actions">
            {r.status !== "published" && (
              <Form method="post"><input type="hidden" name="id" value={r.id} /><button name="intent" value="publish" className="btn sm">Publish</button></Form>
            )}
            {r.status !== "hidden" && (
              <Form method="post"><input type="hidden" name="id" value={r.id} /><button name="intent" value="hide" className="btn ghost sm">Hide</button></Form>
            )}
            <Form method="post" onSubmit={(e) => { if (!window.confirm("Delete this review for good?")) e.preventDefault(); }}>
              <input type="hidden" name="id" value={r.id} /><button name="intent" value="delete" className="btn danger sm">Delete</button>
            </Form>
          </div>
          <Form method="post" className="reply-form">
            <input type="hidden" name="id" value={r.id} />
            <input name="reply" id={`reply-${r.id}`} defaultValue={r.reply ?? ""} placeholder="Write a public reply" aria-label="Public reply" />
            <button name="intent" value="reply" className="btn ghost sm">Save reply</button>
          </Form>
        </article>
      ))}
    </>
  );
}
