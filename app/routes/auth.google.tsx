import { redirect } from "react-router";
import { googleEnabled, startGoogleLogin } from "../lib/google.server";
import type { Route } from "./+types/auth.google";

export async function loader({ request }: Route.LoaderArgs) {
  if (!googleEnabled()) throw redirect("/login");
  return startGoogleLogin(request);
}
