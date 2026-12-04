import { Form } from "react-router";
import { updateBusiness } from "../lib/data.server";
import { requireBusiness } from "../lib/auth.server";
import { DEMO_MESSAGE, isDemo, safeWebsite } from "../lib/security.server";
import type { Route } from "./+types/dashboard.settings";

export const meta = () => [{ title: "Settings – Review Mi" }];

export async function loader({ request }: Route.LoaderArgs) {
  const { business } = await requireBusiness(request);
  return { business };
}

export async function action({ request }: Route.ActionArgs) {
  const { business } = await requireBusiness(request);
  if (isDemo(business)) return { error: DEMO_MESSAGE };
  const f = await request.formData();
  const websiteInput = String(f.get("website") || "").trim();
  const website = safeWebsite(websiteInput);
  if (websiteInput && !website) return { error: "Website must be a normal web address, like https://yourstore.com." };
  const color = String(f.get("brandColor") || "");
  await updateBusiness(business.id, {
      name: String(f.get("name") || business.name).trim().slice(0, 80) || business.name,
      website,
      brandColor: /^#[0-9a-f]{6}$/i.test(color) ? color : business.brandColor,
      autoPublish: f.get("autoPublish") === "on",
      minAutoStar: Math.min(5, Math.max(1, Number(f.get("minAutoStar")) || 4)),
  });
  return { saved: true };
}

export default function Settings({ loaderData, actionData }: Route.ComponentProps) {
  const b = loaderData.business;
  return (
    <>
      <h1 style={{ fontSize: 36 }}>Settings</h1>
      {actionData && "saved" in actionData && <div className="success">Saved.</div>}
      {actionData && "error" in actionData && <div className="error">{actionData.error}</div>}
      <Form method="post" className="card" style={{ maxWidth: 560 }}>
        <label>Store name<input name="name" id="name" defaultValue={b.name} /></label>
        <label>Website<input name="website" id="website" defaultValue={b.website ?? ""} placeholder="https://yourstore.com" /></label>
        <label>Brand colour<input name="brandColor" id="brandColor" type="color" defaultValue={b.brandColor} style={{ height: 46, padding: 4 }} /></label>
        <label className="check"><input type="checkbox" name="autoPublish" id="autoPublish" defaultChecked={b.autoPublish} />Publish new reviews automatically</label>
        <label>…when the rating is at least
          <select name="minAutoStar" id="minAutoStar" defaultValue={b.minAutoStar}>
            {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} stars</option>)}
          </select>
        </label>
        <p className="meta">Lower ratings always wait for your approval. Public page: /r/{b.slug}</p>
        <button className="btn">Save settings</button>
      </Form>
    </>
  );
}
