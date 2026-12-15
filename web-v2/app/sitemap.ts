import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

/* Privacy and Impressum are left out: they are indexable since Emil's real
   text replaced the stubs (2026-12-15), but there is nothing on them anyone
   searches for, and the footer links them from every page. */
const routes = ["", "/about", "/contact", "/faq", "/how-it-works"];

export default function sitemap(): MetadataRoute.Sitemap {
  return routes.map((route) => ({
    url: `${SITE_URL}${route}`,
    lastModified: new Date(),
    changeFrequency: route === "" ? "weekly" : "monthly",
    priority: route === "" ? 1 : 0.7,
  }));
}
