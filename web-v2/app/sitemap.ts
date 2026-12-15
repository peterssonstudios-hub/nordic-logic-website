import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

/* Privacy and Impressum are deliberately left out — both are placeholder
   stubs (LegalStub) until real legal content lands, and carry `noindex`
   for the same reason. Listing a page here that tells crawlers not to
   index it is a contradiction, not a hedge. */
const routes = ["", "/about", "/contact", "/faq", "/how-it-works"];

export default function sitemap(): MetadataRoute.Sitemap {
  return routes.map((route) => ({
    url: `${SITE_URL}${route}`,
    lastModified: new Date(),
    changeFrequency: route === "" ? "weekly" : "monthly",
    priority: route === "" ? 1 : 0.7,
  }));
}
