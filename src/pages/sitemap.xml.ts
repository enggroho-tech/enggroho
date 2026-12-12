import type { APIRoute } from "astro";
import { SERVICES } from "../data/services";

const PAGES = [
  { path: "/", priority: "1.0" },
  { path: "/ketentuan", priority: "0.4" },
  { path: "/privacy", priority: "0.3" },
  { path: "/llms.txt", priority: "0.3" },
  ...SERVICES.map((s) => ({ path: `/${s.slug}`, priority: "0.8" })),
];

export const GET: APIRoute = () => {
  const today = new Date().toISOString().slice(0, 10);
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${PAGES.map((p) => `  <url><loc>https://www.enggroho.id${p.path}</loc><lastmod>${today}</lastmod><priority>${p.priority}</priority></url>`).join("\n")}
</urlset>
`;
  return new Response(body, { headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=3600" } });
};
