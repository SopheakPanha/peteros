import { getProject } from "@/content/projects";

export type AppId =
  | "welcome"
  | "explorer"
  | "projects"
  | "about"
  | "skills"
  | "resume"
  | "contact"
  | "terminal"
  | "settings";

/** Places File Explorer can show. */
export type Location =
  | { kind: "thispc" }
  | { kind: "home" }
  | { kind: "projects" }
  | { kind: "documents" }
  | { kind: "project"; slug: string };

export type AppProps = { location?: Location };

export type AppMeta = {
  id: AppId;
  title: string;
  /** Short description used in search results. */
  description: string;
  /** Path for deep links. Explorer windows derive theirs from the location. */
  route: string | null;
  size: { w: number; h: number };
  minSize: { w: number; h: number };
  keywords: string[];
};

export const APPS: Record<AppId, AppMeta> = {
  welcome: {
    id: "welcome",
    title: "Welcome",
    description: "A quick introduction",
    route: null,
    size: { w: 640, h: 756 },
    minSize: { w: 360, h: 380 },
    keywords: ["hello", "intro", "start"],
  },
  explorer: {
    id: "explorer",
    title: "File Explorer",
    description: "Browse Peter's files and projects",
    route: null,
    size: { w: 1000, h: 640 },
    minSize: { w: 420, h: 360 },
    keywords: ["files", "folders", "this pc", "explorer", "documents"],
  },
  projects: {
    id: "projects",
    title: "Projects",
    description: "Stackling, Fibi, Orbicap, Sparmate and more",
    route: "/projects",
    size: { w: 1000, h: 660 },
    minSize: { w: 420, h: 360 },
    keywords: ["work", "portfolio", "apps", "games", "code"],
  },
  about: {
    id: "about",
    title: "About Me",
    description: "Who Peter is and what he's working toward",
    route: "/about",
    size: { w: 780, h: 620 },
    minSize: { w: 380, h: 360 },
    keywords: ["profile", "bio", "education", "goals", "peter"],
  },
  skills: {
    id: "skills",
    title: "Skills",
    description: "Languages, tools and what's being learned now",
    route: "/skills",
    size: { w: 880, h: 620 },
    minSize: { w: 380, h: 360 },
    keywords: ["tech", "stack", "languages", "typescript", "lua"],
  },
  resume: {
    id: "resume",
    title: "Resume",
    description: "View or download Peter's resume",
    route: "/resume",
    size: { w: 760, h: 700 },
    minSize: { w: 380, h: 400 },
    keywords: ["cv", "pdf", "experience", "hire"],
  },
  contact: {
    id: "contact",
    title: "Contact",
    description: "Email, GitHub and LinkedIn",
    route: "/contact",
    size: { w: 620, h: 560 },
    minSize: { w: 360, h: 360 },
    keywords: ["email", "reach", "message", "hire", "github", "linkedin"],
  },
  terminal: {
    id: "terminal",
    title: "Terminal",
    description: "A portfolio shell — type help",
    route: "/terminal",
    size: { w: 760, h: 480 },
    minSize: { w: 360, h: 260 },
    keywords: ["shell", "cli", "command", "console"],
  },
  settings: {
    id: "settings",
    title: "Settings",
    description: "Wallpaper, motion, performance and sound",
    route: "/settings",
    size: { w: 760, h: 600 },
    minSize: { w: 380, h: 360 },
    keywords: ["preferences", "wallpaper", "theme", "performance", "sound", "animation"],
  },
};

export const LOCATION_ROOT: Record<"explorer" | "projects", Location> = {
  explorer: { kind: "home" },
  projects: { kind: "projects" },
};

export function locationTitle(loc: Location): string {
  switch (loc.kind) {
    case "thispc":
      return "This PC";
    case "home":
      return "Peter";
    case "projects":
      return "Projects";
    case "documents":
      return "Documents";
    case "project":
      return getProject(loc.slug)?.name ?? "Project";
  }
}

export function locationRoute(loc: Location): string | null {
  if (loc.kind === "projects") return "/projects";
  if (loc.kind === "project") return `/projects/${loc.slug}`;
  return null;
}

/** Breadcrumb trail for a location, root first. */
export function locationTrail(loc: Location): Location[] {
  const pc: Location = { kind: "thispc" };
  const home: Location = { kind: "home" };
  switch (loc.kind) {
    case "thispc":
      return [pc];
    case "home":
      return [pc, home];
    case "projects":
    case "documents":
      return [pc, home, loc];
    case "project":
      return [pc, home, { kind: "projects" }, loc];
  }
}

export const sameLocation = (a: Location, b: Location) =>
  a.kind === b.kind && (a.kind !== "project" || (b.kind === "project" && a.slug === b.slug));
