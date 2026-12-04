import { Logo, Stars, Distribution } from "../components";
import { getUserId } from "../lib/auth.server";
import type { Route } from "./+types/_index";

export const meta = () => [{ title: "Review Me – Product reviews for online stores" }];

export async function loader({ request }: Route.LoaderArgs) {
  return { loggedIn: !!(await getUserId(request)) };
}

export default function Landing({ loaderData }: Route.ComponentProps) {
  return (
    <>
      <div className="wrap">
        <header className="top">
          <Logo />
          <nav>
            {loaderData.loggedIn ? (
              <a className="btn" href="/dashboard">Dashboard</a>
            ) : (
              <>
                <a className="btn ghost" href="/login">Log in</a>
                <a className="btn brand" href="/signup">Start free</a>
              </>
            )}
          </nav>
        </header>
        <section className="hero">
          <div>
            <h1>Turn happy customers into reviews that sell.</h1>
            <p className="lead">Review Me collects star ratings and written reviews from your customers, lets you approve and answer them, and shows them on your store with one line of code.</p>
            <div className="hero-actions">
              <a className="btn brand" href="/signup">Create your store page</a>
              <a className="btn ghost" href="/r/nordlys-coffee">See a live example</a>
            </div>
          </div>
          <div className="mock" aria-label="Example review widget">
            <div className="card">
              <div style={{ display: "flex", gap: 20, alignItems: "center", flexWrap: "wrap" }}>
                <div>
                  <div className="big-avg num">4.7</div>
                  <Stars value={4.7} size={20} />
                  <div className="meta">from 128 reviews</div>
                </div>
                <div style={{ flex: "1 1 180px" }}>
                  <Distribution count={128} dist={[{ star: 5, n: 101 }, { star: 4, n: 19 }, { star: 3, n: 5 }, { star: 2, n: 2 }, { star: 1, n: 1 }]} />
                </div>
              </div>
              <div className="mock-review">
                <Stars value={5} size={15} /> <span className="pill verified">Verified buyer</span>
                <h3 style={{ marginTop: 8 }}>Best beans I have ordered online</h3>
                <p className="meta" style={{ margin: 0 }}>Ingrid S. · Bergen</p>
              </div>
              <div className="mock-review">
                <Stars value={4} size={15} />
                <h3 style={{ marginTop: 8 }}>Fast delivery, great grind</h3>
                <p className="meta" style={{ margin: 0 }}>Marcus L. · Oslo</p>
              </div>
            </div>
            <p className="meta" style={{ margin: "10px 0 0" }}>Sample data</p>
          </div>
        </section>
        <section className="features">
          <div className="card"><div className="feature-icon">01</div><h3>Collect</h3><p className="muted">Share a review link after each order, by email, SMS or a QR code on the packaging.</p></div>
          <div className="card"><div className="feature-icon">02</div><h3>Moderate</h3><p className="muted">Approve, hide or reply to every review. Auto-publish 4 and 5 stars if you like.</p></div>
          <div className="card"><div className="feature-icon">03</div><h3>Display</h3><p className="muted">Paste one script tag to show stars and reviews on any website or product page.</p></div>
        </section>
      </div>
      <section className="band">
        <div className="wrap">
          <h2>Live in three steps</h2>
          <div className="steps" style={{ margin: "20px 0 28px" }}>
            <div><b>1</b>Create your account and add your products.</div>
            <div><b>2</b>Send your review link to customers.</div>
            <div><b>3</b>Paste the widget on your site. Shopify app coming soon.</div>
          </div>
          <a className="btn" href="/signup">Start collecting reviews</a>
        </div>
      </section>
      <footer className="wrap">© {new Date().getFullYear()} Review Me</footer>
    </>
  );
}
