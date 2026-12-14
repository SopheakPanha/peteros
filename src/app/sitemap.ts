import type { MetadataRoute } from "next";
import { profile } from "@/content/profile";
import { projects } from "@/content/projects";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = (profile.siteUrl ?? "http://localhost:3000").replace(/\/$/, "");
  const paths = ["", "/about", "/projects", "/skills", "/resume", "/contact", ...projects.map((p) => `/projects/${p.slug}`)];
  return paths.map((p) => ({ url: `${base}${p}`, changeFrequency: "monthly", priority: p === "" ? 1 : 0.7 }));
}
