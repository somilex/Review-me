import { Form, NavLink, Outlet } from "react-router";
import { Logo } from "../components";
import { requireBusiness } from "../lib/auth.server";
import type { Route } from "./+types/dashboard";

export async function loader({ request }: Route.LoaderArgs) {
  const { user, business } = await requireBusiness(request);
  return { userName: user.name, store: business.name };
}

export default function DashboardLayout({ loaderData }: Route.ComponentProps) {
  const nav = [
    ["/dashboard", "Reviews"],
    ["/dashboard/products", "Products"],
    ["/dashboard/collect", "Collect & display"],
    ["/dashboard/settings", "Settings"],
  ];
  return (
    <div className="dash">
      <aside className="side">
        <Logo />
        {nav.map(([to, label]) => (
          <NavLink key={to} to={to} end className={({ isActive }) => `nav${isActive ? " active" : ""}`}>{label}</NavLink>
        ))}
        <div className="store">
          <div><b>{loaderData.store}</b></div>
          <div>{loaderData.userName}</div>
          <Form method="post" action="/logout"><button className="btn ghost sm">Log out</button></Form>
        </div>
      </aside>
      <main className="main"><Outlet /></main>
    </div>
  );
}
