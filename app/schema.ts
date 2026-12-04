import { pgTable, text, integer, boolean, timestamp, index } from "drizzle-orm/pg-core";
import { createId } from "./lib/id";

const createdAt = () => timestamp("created_at", { withTimezone: true }).notNull().defaultNow();

export const users = pgTable("users", {
  id: text("id").primaryKey().$defaultFn(createId),
  email: text("email").notNull().unique(),
  name: text("name").notNull(),
  passwordHash: text("password_hash"), // null for accounts that only use Google login
  googleId: text("google_id").unique(),
  createdAt: createdAt(),
});

// One store per account. shopDomain links a business to a Shopify store once the Shopify app is added.
export const businesses = pgTable("businesses", {
  id: text("id").primaryKey().$defaultFn(createId),
  ownerId: text("owner_id").notNull().unique().references(() => users.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  website: text("website"),
  brandColor: text("brand_color").notNull().default("#e8590c"),
  autoPublish: boolean("auto_publish").notNull().default(false),
  minAutoStar: integer("min_auto_star").notNull().default(4),
  shopDomain: text("shop_domain").unique(),
  createdAt: createdAt(),
});

export const products = pgTable("products", {
  id: text("id").primaryKey().$defaultFn(createId),
  businessId: text("business_id").notNull().references(() => businesses.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  externalId: text("external_id"), // e.g. Shopify product GID later
  createdAt: createdAt(),
});

export const reviews = pgTable(
  "reviews",
  {
    id: text("id").primaryKey().$defaultFn(createId),
    businessId: text("business_id").notNull().references(() => businesses.id, { onDelete: "cascade" }),
    productId: text("product_id").references(() => products.id, { onDelete: "set null" }),
    rating: integer("rating").notNull(),
    title: text("title").notNull(),
    body: text("body").notNull(),
    authorName: text("author_name").notNull(),
    authorEmail: text("author_email").notNull(),
    status: text("status").notNull().default("pending"), // pending | published | hidden
    verified: boolean("verified").notNull().default(false),
    reply: text("reply"),
    createdAt: createdAt(),
  },
  (t) => [index("reviews_business_status").on(t.businessId, t.status)],
);

// Counts attempts per key (e.g. "login:<ip>") in a time window, for rate limiting.
export const rateLimits = pgTable("rate_limits", {
  key: text("key").primaryKey(),
  windowStart: timestamp("window_start", { withTimezone: true }).notNull(),
  count: integer("count").notNull(),
});
