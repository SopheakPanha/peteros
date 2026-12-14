import type { Metadata } from "next";
import { profile } from "@/content/profile";
import { getProject } from "@/content/projects";
import { APPS, type AppId } from "./apps";

export function appMetadata(app: AppId): Metadata {
  const meta = APPS[app];
  const title = `${meta.title} — ${profile.name}`;
  return {
    title,
    description: `${meta.description}. ${profile.seoDescription}`,
    alternates: meta.route ? { canonical: meta.route } : undefined,
    openGraph: { title, description: meta.description },
  };
}

export function projectMetadata(slug: string): Metadata {
  const p = getProject(slug);
  if (!p) return { title: "Project not found — PeterOS" };
  const title = `${p.name} — ${profile.name}`;
  return {
    title,
    description: `${p.tagline} ${p.summary}`,
    alternates: { canonical: `/projects/${p.slug}` },
    openGraph: { title, description: p.tagline, type: "article" },
  };
}
