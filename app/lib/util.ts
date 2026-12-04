export const slugify = (s: string) =>
  s.toLowerCase().normalize("NFKD").replace(/[^\w\s-]/g, "").trim().replace(/[\s_-]+/g, "-").slice(0, 40) || "store";

export function summarize(reviews: { rating: number }[]) {
  const count = reviews.length;
  const dist = [5, 4, 3, 2, 1].map((s) => ({ star: s, n: reviews.filter((r) => r.rating === s).length }));
  const avg = count ? reviews.reduce((a, r) => a + r.rating, 0) / count : 0;
  return { count, avg, dist };
}

export const fmtDate = (d: string | Date) =>
  new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
