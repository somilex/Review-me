import { Form } from "react-router";
import { addProduct, listProducts, listReviews, removeProduct } from "../lib/data.server";
import { Stars } from "../components";
import { requireBusiness } from "../lib/auth.server";
import { DEMO_MESSAGE, isDemo } from "../lib/security.server";
import type { Route } from "./+types/dashboard.products";

export const meta = () => [{ title: "Products – Review Me" }];

export async function loader({ request }: Route.LoaderArgs) {
  const { business } = await requireBusiness(request);
  const [products, published] = await Promise.all([listProducts(business.id), listReviews(business.id, { status: "published" })]);
  return {
    slug: business.slug,
    products: products.map((p) => {
      const rs = published.filter((r) => r.productId === p.id);
      return { id: p.id, name: p.name, count: rs.length, avg: rs.length ? rs.reduce((a, r) => a + r.rating, 0) / rs.length : 0 };
    }),
  };
}

export async function action({ request }: Route.ActionArgs) {
  const { business } = await requireBusiness(request);
  if (isDemo(business)) return { error: DEMO_MESSAGE };
  const f = await request.formData();
  if (f.get("intent") === "delete") {
    await removeProduct(business.id, String(f.get("id")));
    return { ok: true };
  }
  const name = String(f.get("name") || "").trim().slice(0, 120);
  if (!name) return { error: "Product name is required." };
  await addProduct(business.id, name);
  return { ok: true };
}

export default function Products({ loaderData, actionData }: Route.ComponentProps) {
  return (
    <>
      <h1 style={{ fontSize: 36 }}>Products</h1>
      <p className="muted">Add the products customers can review. Each gets its own review link and star rating.</p>
      <div className="card" style={{ marginBottom: 20 }}>
        {actionData && "error" in actionData && <div className="error">{actionData.error}</div>}
        <Form method="post" className="reply-form" style={{ marginTop: 0 }}>
          <input name="name" id="product-name" placeholder="Product name, e.g. Espresso blend 1 kg" aria-label="Product name" />
          <button className="btn">Add product</button>
        </Form>
      </div>
      <div style={{ overflowX: "auto" }}>
        <table>
          <thead><tr><th>Product</th><th>Rating</th><th>Reviews</th><th>Review link</th><th></th></tr></thead>
          <tbody>
            {loaderData.products.map((p) => (
              <tr key={p.id}>
                <td>{p.name}</td>
                <td style={{ whiteSpace: "nowrap" }}>{p.count ? <><Stars value={p.avg} size={14} /> <span className="num">{p.avg.toFixed(1)}</span></> : <span className="muted">–</span>}</td>
                <td className="num">{p.count}</td>
                <td><a href={`/r/${loaderData.slug}?product=${p.id}#write`} target="_blank" rel="noreferrer">Open</a></td>
                <td>
                  <Form method="post"><input type="hidden" name="id" value={p.id} /><button name="intent" value="delete" className="btn danger sm">Remove</button></Form>
                </td>
              </tr>
            ))}
            {loaderData.products.length === 0 && <tr><td colSpan={5} className="muted">No products yet. Reviews can still be left for the store as a whole.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
