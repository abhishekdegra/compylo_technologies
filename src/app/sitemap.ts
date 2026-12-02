import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_SITE_URL || "https://compylotechnologies.in";
  return ["", "/services", "/work", "/about", "/team", "/careers", "/contact", "/book", "/privacy", "/terms"].map((path) => ({ url: `${base}${path}`, lastModified: new Date(), changeFrequency: path === "" ? "weekly" : "monthly", priority: path === "" ? 1 : path === "/privacy" || path === "/terms" ? .3 : .8 }));
}
