# Review Mi

Product reviews for online stores. Store owners sign up, share a review link, approve and reply to reviews, and show them on any website with one script tag.

## What's inside

| Page | What it does |
|---|---|
| `/` | Landing page |
| `/signup`, `/login` | Accounts (email + password, hashed with bcrypt, secure cookie session) |
| `/dashboard` | Reviews: average, star breakdown, filter, publish / hide / delete, public replies |
| `/dashboard/products` | Products, each with its own rating and review link |
| `/dashboard/collect` | Review link, email template, widget code, JSON feed |
| `/dashboard/settings` | Store name, website, brand colour, auto-publish rules |
| `/r/<store>` | Public review page with the "write a review" form (spam honeypot included) |
| `/widget.js` | Embeddable widget for any site: `<div data-reviewme="<store>"></div>` |
| `/api/<store>/reviews` | Public JSON feed (CORS open) |

Stack: React Router 7 (the same framework as Shopify's app template), Drizzle ORM, libSQL/SQLite. Tables are created automatically on first start.

## Run it on your computer

Needs Node 20 or newer.

```bash
npm install
cp .env.example .env      # then set SESSION_SECRET to a long random string
npm run seed              # optional: demo store "Nordlys Coffee"
npm run dev               # http://localhost:3000
```

Demo login: `demo@reviewme.app` / `demo1234`. The demo store and its reviews are sample data.

## Put it online

The app is a Node server with a database, so it needs a host that runs Node plus a hosted database.

**Database (free):** create a database at turso.tech and copy its URL and token into
`DATABASE_URL` (libsql://…) and `DATABASE_AUTH_TOKEN`.

**Server, easiest option, Render.com (free tier):**
1. Push this folder to a GitHub repo.
2. Render → New → Web Service → pick the repo.
3. Build command `npm install && npm run build`, start command `npm start`.
4. Environment: `DATABASE_URL`, `DATABASE_AUTH_TOKEN`, `SESSION_SECRET`, `NODE_ENV=production`.
5. Add your domain (e.g. reviewme.no) under Settings → Custom domains.

A `Dockerfile` is included for Fly.io, Railway or any Docker host. Netlify also works with the React Router Netlify adapter (`@netlify/vite-plugin-react-router`); the Turso database is what makes serverless hosting possible.

## Upgrading to a Shopify app later

The code is laid out for this:

- All database access is in `app/lib/data.server.ts`, so a Shopify layer reuses the same functions.
- `businesses.shop_domain` links a Review Mi store to a Shopify shop; `products.external_id` holds the Shopify product ID.
- `/api/<store>/reviews` already serves what a Shopify theme block needs.

Steps when ready:
1. Create an app in the Shopify Partner dashboard and add `@shopify/shopify-app-react-router` (Shopify login replaces email/password for merchants).
2. Add a **theme app extension** with "Star rating" and "Reviews" blocks that read the JSON feed.
3. Sync products from the Admin API into `products` (with `external_id`).
4. Use the `orders/fulfilled` webhook to send review requests and mark reviews as verified buyers.
5. Add the required GDPR webhooks (`customers/data_request`, `customers/redact`, `shop/redact`) and submit for App Store review.
