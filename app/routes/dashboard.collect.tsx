import { listProducts } from "../lib/data.server";
import { requireBusiness } from "../lib/auth.server";
import type { Route } from "./+types/dashboard.collect";

export const meta = () => [{ title: "Collect & display – Review Me" }];

export async function loader({ request }: Route.LoaderArgs) {
  const { business } = await requireBusiness(request);
  const origin = new URL(request.url).origin;
  const products = (await listProducts(business.id)).map((p) => ({ id: p.id, name: p.name }));
  return { origin, slug: business.slug, name: business.name, products };
}

export default function Collect({ loaderData }: Route.ComponentProps) {
  const { origin, slug, name, products } = loaderData;
  const link = `${origin}/r/${slug}#write`;
  const widget = `<div data-reviewme="${slug}"></div>\n<script src="${origin}/widget.js" async></script>`;
  const productWidget = products[0]
    ? `<div data-reviewme="${slug}" data-product="${products[0].id}"></div>\n<script src="${origin}/widget.js" async></script>`
    : null;
  const email = `Subject: How did we do?\n\nHi,\n\nThanks for your order from ${name}. Would you take a minute to rate it?\n\n${link}\n\nThank you!`;
  const copy = (t: string) => navigator.clipboard?.writeText(t).catch(() => {});
  return (
    <>
      <h1 style={{ fontSize: 36 }}>Collect &amp; display</h1>
      <div className="two">
        <section className="card">
          <h2>1. Your review link</h2>
          <p className="muted">Send it after each order, or print it as a QR code on your packaging.</p>
          <div className="code">{link}</div>
          <div className="actions"><button className="btn sm" onClick={() => copy(link)}>Copy link</button><a className="btn ghost sm" href={link} target="_blank" rel="noreferrer">Open</a></div>
          <h3 style={{ marginTop: 22 }}>Email template</h3>
          <div className="code">{email}</div>
          <div className="actions"><button className="btn ghost sm" onClick={() => copy(email)}>Copy email</button></div>
        </section>
        <section className="card">
          <h2>2. Show reviews on your site</h2>
          <p className="muted">Paste this where the reviews should appear. Works on any website, including Framer (Embed component) and Shopify themes (Custom Liquid).</p>
          <div className="code">{widget}</div>
          <div className="actions"><button className="btn sm" onClick={() => copy(widget)}>Copy code</button></div>
          {productWidget && (
            <>
              <h3 style={{ marginTop: 22 }}>For one product</h3>
              <p className="muted">Add <code>data-product</code> with the product's ID to show only its reviews.</p>
              <div className="code">{productWidget}</div>
            </>
          )}
          <h3 style={{ marginTop: 22 }}>JSON feed</h3>
          <div className="code">{`${origin}/api/${slug}/reviews`}</div>
        </section>
      </div>
    </>
  );
}
