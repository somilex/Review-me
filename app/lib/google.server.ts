// "Sign in with Google" using the standard OAuth 2.0 / OpenID Connect code flow with PKCE.
// Needs GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET. Redirect URI: <your site>/auth/google/callback
import { createCookie } from "react-router";
import crypto from "node:crypto";

export const googleEnabled = () => !!(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);

const flowCookie = createCookie("rm_google", {
  httpOnly: true,
  sameSite: "lax",
  path: "/auth/google",
  secure: process.env.NODE_ENV === "production",
  maxAge: 600,
  secrets: [process.env.SESSION_SECRET || "local-dev-only-secret"],
});

const b64url = (buf: Buffer) => buf.toString("base64url");
const redirectUri = (request: Request) => `${new URL(request.url).origin}/auth/google/callback`;

export async function startGoogleLogin(request: Request) {
  const state = b64url(crypto.randomBytes(24));
  const verifier = b64url(crypto.randomBytes(32));
  const challenge = b64url(crypto.createHash("sha256").update(verifier).digest());
  const url = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  url.search = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID!,
    redirect_uri: redirectUri(request),
    response_type: "code",
    scope: "openid email profile",
    state,
    code_challenge: challenge,
    code_challenge_method: "S256",
    prompt: "select_account",
  }).toString();
  return new Response(null, {
    status: 302,
    headers: { Location: url.toString(), "Set-Cookie": await flowCookie.serialize({ state, verifier }) },
  });
}

export type GoogleProfile = { sub: string; email: string; name: string };

// Returns the verified Google profile, or an error message for the person.
export async function finishGoogleLogin(request: Request): Promise<{ profile: GoogleProfile } | { error: string }> {
  try {
    return await exchange(request);
  } catch (e) {
    console.error("Google sign-in failed", e);
    return { error: "Could not reach Google. Please try again." };
  }
}

async function exchange(request: Request): Promise<{ profile: GoogleProfile } | { error: string }> {
  const params = new URL(request.url).searchParams;
  if (params.get("error")) return { error: "Google sign-in was cancelled." };
  const saved = (await flowCookie.parse(request.headers.get("Cookie"))) as { state?: string; verifier?: string } | null;
  const state = params.get("state");
  // The state check stops other sites from tricking someone into a login they didn't start.
  if (!saved?.state || !saved.verifier || !state || state !== saved.state) return { error: "Sign-in expired. Please try again." };
  const code = params.get("code");
  if (!code) return { error: "Google did not return a sign-in code." };

  const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: process.env.GOOGLE_CLIENT_ID!,
      client_secret: process.env.GOOGLE_CLIENT_SECRET!,
      redirect_uri: redirectUri(request),
      grant_type: "authorization_code",
      code_verifier: saved.verifier,
    }),
  });
  if (!tokenRes.ok) return { error: "Could not complete Google sign-in." };
  const { access_token } = (await tokenRes.json()) as { access_token?: string };
  if (!access_token) return { error: "Could not complete Google sign-in." };

  const infoRes = await fetch("https://openidconnect.googleapis.com/v1/userinfo", { headers: { Authorization: `Bearer ${access_token}` } });
  if (!infoRes.ok) return { error: "Could not read your Google profile." };
  const info = (await infoRes.json()) as { sub?: string; email?: string; email_verified?: boolean; name?: string };
  if (!info.sub || !info.email || info.email_verified !== true) return { error: "Your Google email address is not verified." };
  return { profile: { sub: info.sub, email: info.email.toLowerCase(), name: (info.name || info.email.split("@")[0]).slice(0, 80) } };
}

export const clearGoogleCookie = () => flowCookie.serialize("", { maxAge: 0 });
