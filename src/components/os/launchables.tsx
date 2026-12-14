"use client";

import { useCallback } from "react";
import { profile } from "@/content/profile";
import { projects } from "@/content/projects";
import { APPS, type AppId, type AppProps } from "@/lib/apps";
import { useOSStore } from "@/lib/store";
import { play } from "@/lib/sound";
import { AppTile, FolderIcon, GitHubMark, LinkedInMark, glyphs, type Tone } from "@/components/ui/icons";

export type LaunchKey =
  | "thispc"
  | "explorer"
  | "projects"
  | "about"
  | "skills"
  | "resume"
  | "contact"
  | "terminal"
  | "settings"
  | "welcome"
  | "github"
  | "linkedin"
  | `project:${string}`;

export type Launchable = {
  key: LaunchKey;
  title: string;
  subtitle: string;
  keywords: string[];
};

const appLaunchable = (id: AppId, key: LaunchKey = id): Launchable => ({
  key,
  title: APPS[id].title,
  subtitle: APPS[id].description,
  keywords: APPS[id].keywords,
});

export const LAUNCHABLES: Record<string, Launchable> = {
  thispc: { key: "thispc", title: "This PC", subtitle: "Everything on Peter's machine", keywords: ["computer", "drive", "files"] },
  explorer: appLaunchable("explorer"),
  projects: appLaunchable("projects"),
  about: appLaunchable("about"),
  skills: appLaunchable("skills"),
  resume: appLaunchable("resume"),
  contact: appLaunchable("contact"),
  terminal: appLaunchable("terminal"),
  settings: appLaunchable("settings"),
  welcome: appLaunchable("welcome"),
  github: { key: "github", title: "GitHub", subtitle: "Peter's code on GitHub", keywords: ["code", "repos", "source"] },
  linkedin: { key: "linkedin", title: "LinkedIn", subtitle: "Peter's professional profile", keywords: ["network", "career", "jobs"] },
  ...Object.fromEntries(
    projects.map((p) => [
      `project:${p.slug}`,
      { key: `project:${p.slug}` as LaunchKey, title: p.name, subtitle: p.tagline, keywords: [...p.tech, p.kind, "project"] },
    ]),
  ),
};

const tones: Partial<Record<LaunchKey, Tone>> = {
  thispc: "blue",
  about: "cyan",
  skills: "violet",
  resume: "rose",
  contact: "teal",
  terminal: "ink",
  settings: "slate",
  welcome: "violet",
};

export function LaunchIcon({ k, size = 44 }: { k: LaunchKey; size?: number }) {
  if (k === "explorer") return <FolderIcon size={size * 1.08} badge="user" />;
  if (k === "projects") return <FolderIcon size={size * 1.08} badge="code" />;
  if (k.startsWith("project:")) {
    const p = projects.find((x) => `project:${x.slug}` === k);
    return <FolderIcon size={size * 1.08} badge={p?.featured ? "star" : "code"} />;
  }
  if (k === "github") return <AppTile tone="ink" size={size} glyph={<GitHubMark width={size * 0.5} height={size * 0.5} />} />;
  if (k === "linkedin") return <AppTile tone="linkedin" size={size} glyph={<LinkedInMark width={size * 0.44} height={size * 0.44} />} />;
  const Icon = glyphs[k as keyof typeof glyphs];
  return <AppTile tone={tones[k] ?? "slate"} size={size} icon={Icon} />;
}

const isDev = process.env.NODE_ENV === "development";

/** Returns a function that opens whatever a desktop icon / menu entry points at. */
export function useLaunch() {
  const store = useOSStore();
  return useCallback(
    (key: LaunchKey) => {
      const { open, toast } = store.getState();
      const openApp = (id: AppId, props?: AppProps) => {
        play("open");
        open(id, props);
      };
      if (key === "thispc") return openApp("explorer", { location: { kind: "thispc" } });
      if (key === "explorer") return openApp("explorer", { location: { kind: "home" } });
      if (key === "projects") return openApp("projects", { location: { kind: "projects" } });
      if (key.startsWith("project:")) {
        return openApp("projects", { location: { kind: "project", slug: key.slice(8) } });
      }
      if (key === "github" || key === "linkedin") {
        const url = profile.links[key];
        const label = key === "github" ? "GitHub" : "LinkedIn";
        if (url) {
          window.open(url, "_blank", "noopener,noreferrer");
          return;
        }
        play("error");
        toast(
          isDev
            ? `${label} link not set. Add it to links.${key} in src/content/profile.ts.`
            : `Peter's ${label} profile isn't linked yet.`,
        );
        return;
      }
      openApp(key as AppId);
    },
    [store],
  );
}
