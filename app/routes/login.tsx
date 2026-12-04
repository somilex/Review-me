import { Form, redirect } from "react-router";
import { GoogleButton, Logo } from "../components";
import { googleEnabled } from "../lib/google.server";
import { createUserSession, getUserId, login } from "../lib/auth.server";
import { clientIp, rateLimit } from "../lib/security.server";
import type { Route } from "./+types/login";

export const meta = () => [{ title: "Log in – Review Mi" }];

export async function loader({ request }: Route.LoaderArgs) {
  if (await getUserId(request)) throw redirect("/dashboard");
  return { google: googleEnabled() };
}

export async function action({ request }: Route.ActionArgs) {
  const f = await request.formData();
  const email = String(f.get("email") || "").toLowerCase().trim().slice(0, 200);
  const ip = clientIp(request);
  // At most 5 attempts per email and 20 per IP address every 15 minutes.
  const okEmail = await rateLimit(`login:email:${email}`, 5, 900);
  const okIp = await rateLimit(`login:ip:${ip}`, 20, 900);
  if (!okEmail || !okIp) return { error: "Too many attempts. Please wait 15 minutes and try again." };
  const user = await login(email, String(f.get("password") || "").slice(0, 200));
  if (!user) return { error: "Wrong email or password." };
  return createUserSession(user.id);
}

export default function Login({ loaderData, actionData }: Route.ComponentProps) {
  return (
    <main className="narrow">
      <p><Logo /></p>
      <h1 style={{ fontSize: 34 }}>Welcome back</h1>
      {actionData?.error && <div className="error">{actionData.error}</div>}
      {loaderData?.google && <GoogleButton />}
      <Form method="post">
        <label>Email<input name="email" id="email" type="email" autoComplete="email" required /></label>
        <label>Password<input name="password" id="password" type="password" autoComplete="current-password" required /></label>
        <button className="btn" style={{ width: "100%" }}>Log in</button>
      </Form>
      <p className="muted" style={{ marginTop: 18 }}>New here? <a href="/signup">Create an account</a></p>
      <p className="meta">Want to look around first? Demo login: demo@reviewme.app / demo1234 (read-only)</p>
    </main>
  );
}
