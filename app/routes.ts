import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  index("routes/_index.tsx"),
  route("signup", "routes/signup.tsx"),
  route("login", "routes/login.tsx"),
  route("logout", "routes/logout.tsx"),
  route("dashboard", "routes/dashboard.tsx", [
    index("routes/dashboard._index.tsx"),
    route("products", "routes/dashboard.products.tsx"),
    route("collect", "routes/dashboard.collect.tsx"),
    route("settings", "routes/dashboard.settings.tsx"),
  ]),
  route("r/:slug", "routes/r.$slug.tsx"),
  route("api/:slug/reviews", "routes/api.$slug.reviews.tsx"),
  route("widget.js", "routes/widget[.]js.tsx"),
] satisfies RouteConfig;
