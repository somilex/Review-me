// Netlify Database (managed Postgres). The connection is configured automatically on Netlify
// and by the Netlify Vite plugin in local dev. Tables come from netlify/database/migrations.
import { drizzle } from "drizzle-orm/netlify-db";
import * as schema from "./schema";

export const db = drizzle({ schema });
export { schema };
