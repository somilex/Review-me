// All database access lives here, so a Shopify layer can reuse the same functions later.
import { and, asc, desc, eq } from "drizzle-orm";
import { db, schema } from "../db.server";

const { users, businesses, products, reviews } = schema;
export type Status = "pending" | "published" | "hidden";

export const findUserByEmail = async (email: string) =>
  (await db.select().from(users).where(eq(users.email, email)).limit(1))[0] ?? null;

export async function findUserWithBusiness(id: string) {
  const row = (await db.select().from(users).leftJoin(businesses, eq(businesses.ownerId, users.id)).where(eq(users.id, id)).limit(1))[0];
  return row ? { user: row.users, business: row.businesses } : null;
}

export const findBusinessBySlug = async (slug: string) =>
  (await db.select().from(businesses).where(eq(businesses.slug, slug)).limit(1))[0] ?? null;

export async function createAccount(a: { name: string; email: string; passwordHash: string; store: string; slug: string }) {
  const [user] = await db.insert(users).values({ name: a.name, email: a.email, passwordHash: a.passwordHash }).returning();
  await db.insert(businesses).values({ ownerId: user.id, name: a.store, slug: a.slug });
  return user;
}

export const updateBusiness = (id: string, data: Partial<typeof businesses.$inferInsert>) =>
  db.update(businesses).set(data).where(eq(businesses.id, id));

export const listProducts = (businessId: string) =>
  db.select().from(products).where(eq(products.businessId, businessId)).orderBy(asc(products.createdAt));

export const findProduct = async (businessId: string, id: string) =>
  (await db.select().from(products).where(and(eq(products.businessId, businessId), eq(products.id, id))).limit(1))[0] ?? null;

export const addProduct = (businessId: string, name: string, externalId?: string) =>
  db.insert(products).values({ businessId, name, externalId }).returning();

export const removeProduct = (businessId: string, id: string) =>
  db.delete(products).where(and(eq(products.businessId, businessId), eq(products.id, id)));

export async function listReviews(businessId: string, opts: { status?: Status; productId?: string | null; limit?: number } = {}) {
  const where = [eq(reviews.businessId, businessId)];
  if (opts.status) where.push(eq(reviews.status, opts.status));
  if (opts.productId) where.push(eq(reviews.productId, opts.productId));
  const rows = await db
    .select({ review: reviews, productName: products.name })
    .from(reviews)
    .leftJoin(products, eq(products.id, reviews.productId))
    .where(and(...where))
    .orderBy(desc(reviews.createdAt))
    .limit(opts.limit ?? 500);
  return rows.map((r) => ({ ...r.review, productName: r.productName }));
}

export const addReview = (data: typeof reviews.$inferInsert) => db.insert(reviews).values(data);

export async function updateReview(businessId: string, id: string, data: Partial<typeof reviews.$inferInsert>) {
  await db.update(reviews).set(data).where(and(eq(reviews.businessId, businessId), eq(reviews.id, id)));
}

export const deleteReview = (businessId: string, id: string) =>
  db.delete(reviews).where(and(eq(reviews.businessId, businessId), eq(reviews.id, id)));

export const findUserByGoogleId = async (googleId: string) =>
  (await db.select().from(users).where(eq(users.googleId, googleId)).limit(1))[0] ?? null;

// Google has proven the person owns this email, so the Google login takes over the account.
// Any old password is removed, so whoever might have registered that email first loses access.
export async function linkGoogle(userId: string, googleId: string) {
  await db.update(users).set({ googleId, passwordHash: null }).where(eq(users.id, userId));
}

export async function createGoogleUser(a: { name: string; email: string; googleId: string }) {
  const [user] = await db.insert(users).values({ name: a.name, email: a.email, googleId: a.googleId }).returning();
  return user;
}

export const createBusiness = (ownerId: string, name: string, slug: string) =>
  db.insert(businesses).values({ ownerId, name, slug }).returning();
