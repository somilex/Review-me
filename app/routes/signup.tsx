import { Form, redirect } from "react-router";
import { createAccount, findBusinessBySlug, findUserByEmail } from "../lib/data.server";
import { GoogleButton, Logo } from "../components";
import { googleEnabled } from "../lib/google.server";
import { createUserSession, getUserId, hashPassword } from "../lib/auth.server";
import { slugify } from "../lib/util";
import { clientIp, rateLimit } from "../lib/security.server";
import type { Route } from "./+types/signup";

export const meta = () => [{ title: "Create account – Review Mi" }];

export async function loader({ request }: Route.LoaderArgs) {
  if (await getUserId(request)) throw redirect("/dashboard");
  return { google: googleEnabled() };
}

export async function action({ request }: Route.ActionArgs) {
  const f = await request.formData();
  if (!(await rateLimit(`signup:${clientIp(request)}`, 5, 3600))) return { error: "Too many sign-ups from your network. Please try again later." };
  const name = String(f.get("name") || "").trim().slice(0, 80);
  const email = String(f.get("email") || "").toLowerCase().trim().slice(0, 200);
  const password = String(f.get("password") || "");
  const store = String(f.get("store") || "").trim().slice(0, 80);
  if (!name || !store) return { error: "Please fill in your name and store name." };
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return { error: "Please enter a valid email." };
  if (password.length < 10 || password.length > 200) return { error: "Password must be 10 to 200 characters." };
  if (await findUserByEmail(email)) return { error: "An account with this email already exists." };

  let slug = slugify(store);
  for (let i = 2; await findBusinessBySlug(slug); i++) slug = `${slugify(store)}-${i}`;

  const user = await createAccount({ name, email, passwordHash: await hashPassword(password), store, slug });
  return createUserSession(user.id, "/dashboard?welcome=1");
}

export default function Signup({ loaderData, actionData }: Route.ComponentProps) {
  return (
    <main className="narrow">
      <p><Logo /></p>
      <h1 style={{ fontSize: 34 }}>Create your account</h1>
      <p className="muted">Free to start. No card needed.</p>
      {actionData?.error && <div className="error">{actionData.error}</div>}
      {loaderData?.google && <GoogleButton />}
      <Form method="post">
        <label>Your name<input name="name" id="name" autoComplete="name" required /></label>
        <label>Store name<input name="store" id="store" placeholder="e.g. Nordlys Coffee" required /></label>
        <label>Email<input name="email" id="email" type="email" autoComplete="email" required /></label>
        <label>Password<input name="password" id="password" type="password" autoComplete="new-password" minLength={10} required /></label>
        <button className="btn brand" style={{ width: "100%" }}>Create account</button>
      </Form>
      <p className="muted" style={{ marginTop: 18 }}>Already have an account? <a href="/login">Log in</a></p>
    </main>
  );
}
