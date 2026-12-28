/**
 * Skills dashboard content. Listed skills come from the technologies used
 * in your projects. Add or remove freely — no levels or ratings are shown,
 * on purpose.
 */

export type SkillGroup = {
  id: string;
  title: string;
  blurb: string;
  icon: "code" | "layout" | "database" | "wrench" | "gamepad" | "sparkles";
  skills: { name: string; note?: string }[];
};

export const skillGroups: SkillGroup[] = [
  {
    id: "languages",
    title: "Programming languages",
    blurb: "Languages I've shipped projects in.",
    icon: "code",
    skills: [
      { name: "TypeScript", note: "Stackling, Fibi, Orbicap, Sparmate" },
      { name: "JavaScript", note: "Cyberthreat Detector" },
      { name: "Python", note: "taught it as a coding tutor" },
      { name: "Lua", note: "KART ME!" },
      { name: "HTML & CSS" },
    ],
  },
  {
    id: "frontend",
    title: "Frontend development",
    blurb: "Building the parts people see and use.",
    icon: "layout",
    skills: [
      { name: "React", note: "Stackling, Orbicap, Sparmate, PeterOS" },
      { name: "React Native (Expo)", note: "Fibi" },
      { name: "Next.js", note: "Stackling, PeterOS" },
      { name: "Tailwind CSS", note: "PeterOS" },
      { name: "Three.js / React Three Fiber", note: "PeterOS wallpaper" },
    ],
  },
  {
    id: "platforms",
    title: "Mobile, desktop and browser apps",
    blurb: "Software that runs outside a normal web page.",
    icon: "sparkles",
    skills: [
      { name: "Android (Expo)", note: "Fibi" },
      { name: "Electron", note: "Orbicap" },
      { name: "Chrome Extensions (Manifest V3)", note: "Sparmate" },
      { name: "WebAssembly", note: "Stackling, Sparmate" },
      { name: "Media capture & ffmpeg", note: "Orbicap" },
    ],
  },
  {
    id: "backend",
    title: "Backend and databases",
    blurb: "Data and services behind the interface.",
    icon: "database",
    skills: [
      { name: "Supabase (Postgres)", note: "Fibi, LearnLoo" },
      { name: "Row-level security", note: "Fibi" },
      { name: "Edge Functions (Deno)", note: "Fibi AI pipeline" },
      { name: "AI model integration", note: "Fibi (Gemma, Qwen)" },
      { name: "REST APIs", note: "Fibi, Sparmate" },
      { name: "Node.js", note: "Orbicap" },
      { name: "IndexedDB (Dexie)", note: "Sparmate" },
    ],
  },
  {
    id: "tools",
    title: "Testing and tools",
    blurb: "What I build and check my work with.",
    icon: "wrench",
    skills: [
      { name: "Jest", note: "Fibi" },
      { name: "Vitest", note: "unit and integration tests" },
      { name: "Playwright", note: "end-to-end tests" },
      { name: "GitHub Actions", note: "CI" },
      { name: "Git" },
      { name: "Vite" },
      { name: "Cursor" },
      { name: "Roblox Studio" },
    ],
  },
  {
    id: "gamedev",
    title: "Game development",
    blurb: "Real-time, multiplayer, and fun to test.",
    icon: "gamepad",
    skills: [{ name: "Roblox Studio" }, { name: "Lua scripting" }, { name: "Multiplayer gameplay" }],
  },
  {
    id: "learning",
    title: "Currently learning",
    blurb: "Where my study time is going right now.",
    icon: "sparkles",
    skills: [{ name: "Software architecture" }, { name: "Backend and database design" }, { name: "Application security" }],
  },
];
