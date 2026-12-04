import { createCookieSessionStorage, redirect } from "react-router";
import bcrypt from "bcryptjs";
import { findUserByEmail, findUserWithBusiness } from "./data.server";

const secret = process.env.SESSION_SECRET;
if (!secret && process.env.NODE_ENV === "production") {
  throw new Error("SESSION_SECRET is not set. Refusing to start without it.");
}

const storage = createCookieSessionStorage({
  cookie: {
    name: "rm_session",
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: process.env.NODE_ENV === "production",
    secrets: [secret || "local-dev-only-secret"],
    maxAge: 60 * 60 * 24 * 14,
  },
});

export async function getUserId(request: Request) {
  const session = await storage.getSession(request.headers.get("Cookie"));
  return (session.get("userId") as string | undefined) ?? null;
}

export async function requireUser(request: Request) {
  const userId = await getUserId(request);
  if (!userId) throw redirect("/login");
  const found = await findUserWithBusiness(userId);
  if (!found) throw await logout(request);
  return found;
}

export async function requireBusiness(request: Request) {
  const found = await requireUser(request);
  if (!found.business) throw redirect("/onboarding"); // e.g. new Google user who hasn't named a store yet
  return { user: found.user, business: found.business };
}

export async function login(email: string, password: string) {
  const user = await findUserByEmail(email.toLowerCase().trim());
  if (!user || !user.passwordHash) return null; // Google-only accounts have no password
  return (await bcrypt.compare(password, user.passwordHash)) ? user : null;
}

export const hashPassword = (p: string) => bcrypt.hash(p, 10);

export async function createUserSession(userId: string, to = "/dashboard") {
  const session = await storage.getSession();
  session.set("userId", userId);
  return redirect(to, { headers: { "Set-Cookie": await storage.commitSession(session) } });
}

export async function logout(request: Request) {
  const session = await storage.getSession(request.headers.get("Cookie"));
  return redirect("/login", { headers: { "Set-Cookie": await storage.destroySession(session) } });
}
