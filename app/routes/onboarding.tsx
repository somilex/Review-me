import { Form, redirect } from "react-router";
import { Logo } from "../components";
import { requireUser } from "../lib/auth.server";
import { createBusiness, findBusinessBySlug } from "../lib/data.server";
import { slugify } from "../lib/util";
import type { Route } from "./+types/onboarding";

export const meta = () => [{ title: "Name your store – Review Mi" }];

export async function loader({ request }: Route.LoaderArgs) {
  const { user, business } = await requireUser(request);
  if (business) throw redirect("/dashboard");
  return { name: user.name };
}

export async function action({ request }: Route.ActionArgs) {
  const { user, business } = await requireUser(request);
  if (business) throw redirect("/dashboard");
  const store = String((await request.formData()).get("store") || "").trim().slice(0, 80);
  if (!store) return { error: "Please enter your store name." };
  let slug = slugify(store);
  for (let i = 2; await findBusinessBySlug(slug); i++) slug = `${slugify(store)}-${i}`;
  await createBusiness(user.id, store, slug);
  throw redirect("/dashboard?welcome=1");
}

export default function Onboarding({ loaderData, actionData }: Route.ComponentProps) {
  return (
    <main className="narrow">
      <p><Logo /></p>
      <h1 style={{ fontSize: 34 }}>Welcome, {loaderData.name.split(" ")[0]}</h1>
      <p className="muted">One last thing: what is your store called?</p>
      {actionData?.error && <div className="error">{actionData.error}</div>}
      <Form method="post">
        <label>Store name<input name="store" id="store" placeholder="e.g. Nordlys Coffee" required autoFocus /></label>
        <button className="btn brand" style={{ width: "100%" }}>Create my store page</button>
      </Form>
    </main>
  );
}
