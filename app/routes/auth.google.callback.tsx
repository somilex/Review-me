import { Logo } from "../components";
import { createUserSession } from "../lib/auth.server";
import { createGoogleUser, findUserByEmail, findUserByGoogleId, findUserWithBusiness, linkGoogle } from "../lib/data.server";
import { finishGoogleLogin, googleEnabled } from "../lib/google.server";
import { clientIp, rateLimit } from "../lib/security.server";
import type { Route } from "./+types/auth.google.callback";

export async function loader({ request }: Route.LoaderArgs) {
  if (!googleEnabled()) return { error: "Google sign-in is not set up yet." };
  if (!(await rateLimit(`google:${clientIp(request)}`, 20, 900))) return { error: "Too many attempts. Please wait a few minutes." };
  const result = await finishGoogleLogin(request);
  if ("error" in result) return { error: result.error };
  const { sub, email, name } = result.profile;

  let user = await findUserByGoogleId(sub);
  if (!user) {
    const existing = await findUserByEmail(email);
    if (existing) {
      if (existing.googleId && existing.googleId !== sub) return { error: "This email is already linked to a different Google account." };
      await linkGoogle(existing.id, sub);
      user = existing;
    } else {
      user = await createGoogleUser({ name, email, googleId: sub });
    }
  }
  const found = await findUserWithBusiness(user.id);
  return createUserSession(user.id, found?.business ? "/dashboard" : "/onboarding");
}

export default function GoogleCallback({ loaderData }: Route.ComponentProps) {
  return (
    <main className="narrow">
      <p><Logo /></p>
      <h1 style={{ fontSize: 30 }}>Sign-in didn't work</h1>
      <div className="error">{loaderData?.error}</div>
      <p><a className="btn" href="/login">Back to log in</a></p>
    </main>
  );
}
