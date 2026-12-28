/**
 * Project write-ups shown in File Explorer → Projects and at /projects/<slug>.
 *
 * Only the facts you've confirmed are filled in. Empty fields are hidden
 * from visitors; in `npm run dev` they appear as dashed "add this" hints.
 *
 * Screenshots: put images in /public/projects/<slug>/ and list them as
 *   { src: "/projects/learnloo/home.png", alt: "LearnLoo home screen" }
 */

export type Screenshot = { src: string; alt: string };

export type Project = {
  slug: string;
  name: string;
  /** One line shown on folder tiles and search results. */
  tagline: string;
  /** Short category, e.g. "Web app" or "Roblox game". */
  kind: string;
  /** Accent used for the folder badge and project header. */
  accent: "cyan" | "violet" | "amber" | "emerald";
  summary: string;
  tech: string[];
  problem: string | null;
  features: string[];
  challenges: string[];
  architecture: string[];
  screenshots: Screenshot[];
  repo: string | null;
  demo: string | null;
  /** Featured projects get the larger tile in Explorer. */
  featured: boolean;
  /** Short demo video, e.g. "/projects/nova-capture/demo.mp4". Shown at the top of the project. */
  video?: string;
  /** Picture shown before the video plays. Without it, the first screenshot is used. */
  poster?: string;
  /** Hidden projects stay in this file but are not shown anywhere on the site. */
  hidden?: boolean;
};

const allProjects: Project[] = [
  {
    slug: "fibi",
    name: "Fibi",
    tagline: "An AI health and nutrition tracker for Android, coached by a sprout mascot.",
    kind: "Android app",
    accent: "emerald",
    summary:
      "Fibi is an Android health tracker with a sprout mascot that coaches you. It works out your daily calorie, macro and water targets, logs food by typing, photo or barcode, plans weekly workouts, and gives nutrition tips. It's feature complete and being prepared for launch on Google Play.",
    tech: ["React Native (Expo)", "TypeScript", "Expo Router", "Supabase (Postgres, Auth, Edge Functions)", "Open-weight AI models (Gemma, Qwen)", "USDA FoodData Central", "Jest"],
    problem:
      "Tracking what you eat is tedious, and most apps just show numbers. I wanted an app where you can type or snap a meal, and a friendly coach tells you what's going well and one thing to change.",
    features: [
      "Onboarding that works out calorie, protein, carb, fat, fiber and water targets from your body stats",
      "Log food by typing a meal, taking a photo, scanning a barcode or adding it by hand, then check the numbers before saving",
      "Menu and nutrition-label photo modes, plus vitamins and minerals for every food",
      "Fibi chat that logs food, water and workouts, changes your plan and answers questions using your day's data",
      "Weekly workout planner with an exercise library, ready-made plans and calories burned",
      "Progress: Fibi grows as your logging streak builds, plus a 7-day calorie chart and weight trend",
      "Weekly check-in, morning check-in and evening recap, reminders, and Health Connect steps and sleep",
      "Works without an account (data stays on the phone), with sign-up for cloud sync and in-app account deletion",
    ],
    challenges: [
      "Keeping AI costs low as a student: the AI runs on an open model, on my own laptop's GPU while developing and on a cheap hosted model for testers. Each user gets a daily limit on AI lookups, and barcode and manual logging still work when the AI is off.",
      "Getting accurate numbers from AI: the model only identifies the foods and portions, and the nutrition comes from USDA FoodData Central (or the product label), so the calories aren't guessed.",
      "Protecting user data: every user table has row-level security, so each person can only read their own rows, and the AI is only reached through a server-side function, never directly from the app.",
    ],
    architecture: [
      "Expo (React Native) app in TypeScript, with Expo Router for file-based screens.",
      "Supabase for sign-in and a Postgres database, with SQL migrations for the tables and row-level security policies.",
      "A Supabase Edge Function (analyze-food) takes meal text or a resized photo, asks an open AI model for the foods and grams, then looks up nutrition from USDA FoodData Central.",
      "Barcode lookups use the Open Food Facts database.",
      "Jest unit tests cover targets, food totals, Fibi's tips, workout math, streaks and growth, the weekly check-in, barcode parsing and the AI reply parser.",
    ],
    screenshots: [
      { src: "/projects/fibi/screens-1.webp", alt: "Home with today's calories and workout, the weekly plan, and progress" },
      { src: "/projects/fibi/screens-2.webp", alt: "Welcome screen, goal setup, and vitamins and minerals on Home" },
    ],
    repo: "https://github.com/SopheakPanha/Fibi",
    demo: null,
    featured: true,
  },
  {
    slug: "nova-capture",
    name: "Nova Capture",
    tagline: "A Windows 11 screen recorder and video editor built with Electron, React and TypeScript.",
    kind: "Desktop app",
    accent: "cyan",
    summary:
      "Nova Capture is a futuristic Windows 11 screen recorder. It records the full screen, a single window or a custom area, with microphone, system audio and a webcam overlay, then lets you trim, cut and export the result in a built-in editor.",
    tech: ["Electron", "React", "TypeScript", "ffmpeg", "Vite", "Vitest", "Playwright"],
    problem:
      "I wanted a screen recorder that looks good, stays out of the way while I'm gaming, and never loses a recording, with simple editing built in so I don't need a second app to trim a clip.",
    features: [
      "Record full screen, one window or a custom area",
      "Microphone, system audio and a movable, resizable webcam overlay",
      "Floating toolbar with pause, screenshot, mute and webcam controls, plus global shortcuts that work from any app",
      "Built-in editor: trim, cut and restore parts on a zoomable timeline, with undo/redo and edits saved automatically",
      "Export to MP4, MOV, WebM or GIF",
      "Library of recordings with thumbnails, rename and delete",
      "Runs from the system tray and recovers unfinished recordings after a crash or power loss",
    ],
    challenges: [
      "Keeping it light while gaming: recordings are encoded as H.264 on the graphics card, frames go straight to the encoder when nothing needs drawing, and the engine runs in its own hidden window so the main window can close to the tray.",
      "Long recordings without running out of memory: video is streamed to disk in one-second chunks, then ffmpeg rewrites the file with a proper duration and seek index when you stop.",
      "Never losing a recording: quitting mid-recording saves it first, and if the app crashes or the PC shuts down, the unfinished file is recovered on the next launch.",
      "Keeping the toolbar out of the video: the toolbar and area frame use Windows content protection, so they're excluded from the capture.",
      "Steady frame rate on a still screen: Windows only sends a frame when something changes, so the last frame is repeated to keep the timing even.",
    ],
    architecture: [
      "Electron main process (Node.js) handles windows, capture sources, the recordings library, settings, the tray, global shortcuts and ffmpeg export jobs.",
      "A preload script exposes a small, safe bridge between the React interface and the main process.",
      "The recording engine captures the screen with getDisplayMedia, mixes microphone and system audio with the Web Audio API, and composites the screen and webcam in an OffscreenCanvas before MediaRecorder encodes it.",
      "A custom nova-media:// protocol streams recordings to the video player with seeking.",
      "Tested at three levels: Vitest unit and integration tests (with real files and ffmpeg), Playwright end-to-end tests that drive the real app, and a script that measures CPU and memory while recording. A GitHub Actions workflow runs them in CI.",
    ],
    screenshots: [
      { src: "/projects/nova-capture/home.webp", alt: "Home: pick what to capture and check your devices" },
      { src: "/projects/nova-capture/record.webp", alt: "Studio: live preview with the webcam overlay and recording settings" },
      { src: "/projects/nova-capture/editor.webp", alt: "Editor: trim and cut on the timeline, then export" },
      { src: "/projects/nova-capture/library.webp", alt: "Library of recordings with filters and search" },
    ],
    repo: "https://github.com/SopheakPanha/nova-capture",
    demo: null,
    featured: true,
  },
  {
    slug: "chess-coach",
    name: "Sparmate",
    tagline: "A Chrome extension that coaches you while you play on Lichess and Chess.com.",
    kind: "Chrome extension",
    accent: "violet",
    summary:
      "Sparmate (first called Chess Coach) is a Chrome extension that helps you get better while you play. It grades your moves, explains your mistakes in plain English, gives hints at the level you choose, and turns your blunders into puzzles. The Stockfish engine runs locally in the browser, and the coach switches itself off during live games against people.",
    tech: ["TypeScript", "React", "Chrome Extensions (Manifest V3)", "Stockfish (WebAssembly)", "chess.js", "IndexedDB (Dexie)", "Vite", "Vitest"],
    problem:
      "I wanted to learn chess while I play instead of only reviewing games afterwards, but without anything that could count as cheating against real opponents.",
    features: [
      "Grades every move and explains mistakes like hanging pieces, forks, pins and double attacks in plain English",
      "Help switch with three levels: Off, Piece (which piece to move) or Move (the best move)",
      "Eval bar, engine lines and a best-move arrow on analysis boards",
      "Review tab: import recent games by Lichess or Chess.com username, a game link or a pasted PGN, and step through every move with the better move shown",
      "Puzzles tab that serves your own mistakes back with spaced repetition",
      "Stats tab with accuracy over time and the kinds of mistakes you make most",
      "Keyboard shortcuts and a side panel that stays open next to the board",
    ],
    challenges: [
      "Fair play: a guard works out what kind of page you're on and only runs the engine against bots, on analysis boards, in finished games and on puzzles. In live games against people, it does nothing until the game ends.",
      "Reading the board without screen scanning: each site has its own reader that reads the pieces from the page's HTML, and a tracker matches every new board to the legal move that produced it.",
      "Running Stockfish inside an extension: the engine is WebAssembly, hosted on a hidden offscreen page, with the background worker routing positions to it and caching results.",
    ],
    architecture: [
      "Content script on the chess page: board reader, fair-play guard, game tracker, and the coach and board overlay.",
      "Background service worker routes messages, caches engine analysis and saves games and puzzles.",
      "Offscreen engine page hosts Stockfish (WebAssembly) behind a UCI wrapper.",
      "React side panel with Coach, Review, Puzzles and Stats tabs.",
      "Move grading and accuracy use win-percentage formulas (the same approach as Lichess). Games and puzzles are stored in IndexedDB with Dexie, so everything stays on your computer.",
      "Unit tests with Vitest cover grading, explanations, hints, move tracking and the board readers.",
    ],
    screenshots: [
      { src: "/projects/chess-coach/panel.webp", alt: "Side panel: a graded game review with the better move, a puzzle from your own mistake, and your stats" },
    ],
    repo: "https://github.com/SopheakPanha/Chess",
    demo: null,
    video: "/projects/chess-coach/demo.mp4",
    poster: "/projects/chess-coach/demo-poster.webp",
    featured: true,
  },
  {
    slug: "learnloo",
    name: "LearnLoo",
    tagline: "A learning application built with TypeScript and Supabase.",
    kind: "Web app",
    accent: "cyan",
    summary:
      "LearnLoo is a learning application. It's written in TypeScript and uses Supabase for its backend.",
    tech: ["TypeScript", "Supabase"],
    problem: null,
    features: [],
    challenges: [],
    architecture: [
      "TypeScript throughout, so data shapes are checked at compile time instead of discovered at runtime.",
      "Supabase provides the hosted backend, built on a Postgres database.",
    ],
    screenshots: [],
    repo: null,
    demo: null,
    featured: false,
  },
  {
    slug: "cyberthreat-detector",
    name: "Cyberthreat Detector",
    tagline: "A cybersecurity web application built with HTML, CSS and JavaScript.",
    kind: "Web app",
    accent: "violet",
    summary:
      "Cyberthreat Detector is a cybersecurity-focused web application built with the core web platform: HTML, CSS and JavaScript.",
    tech: ["HTML", "CSS", "JavaScript"],
    problem: null,
    features: [],
    challenges: [],
    architecture: ["Built on core web technologies — HTML for structure, CSS for presentation and JavaScript for behavior."],
    screenshots: [],
    repo: "https://github.com/SopheakPanha/cyberThreatDetector",
    demo: null,
    featured: false,
  },
  {
    slug: "kart-me",
    name: "KART ME!",
    tagline: "An eight-player multiplayer arcade kart racer on Roblox.",
    kind: "Roblox game",
    accent: "amber",
    summary:
      "KART ME! is an arcade kart racing game built on Roblox with Lua and Roblox Studio. Up to eight players race together across multiple maps, using power-ups to swing the race.",
    tech: ["Lua", "Roblox Studio"],
    problem: null,
    features: [
      "Multiplayer races for up to eight players",
      "Multiple maps to race on",
      "Racing power-ups",
    ],
    challenges: [],
    architecture: [
      "Gameplay is scripted in Lua inside Roblox Studio.",
      "Runs on Roblox's client–server model, which carries the multiplayer sessions.",
    ],
    screenshots: [],
    repo: null,
    demo: null,
    featured: false,
  },
  {
    slug: "quant-trader-autopilot",
    name: "Quant Trader Autopilot",
    tagline: "A trading automation project. Full write-up coming soon.",
    kind: "Project",
    accent: "emerald",
    summary: "Quant Trader Autopilot is a trading automation project. A full write-up is on the way.",
    tech: [],
    problem: null,
    features: [],
    challenges: [],
    architecture: [],
    screenshots: [],
    repo: null,
    demo: null,
    featured: false,
    hidden: true,
  },
];

/** Projects shown on the site (hidden ones are left out everywhere). */
export const projects: Project[] = allProjects.filter((p) => !p.hidden);

export const getProject = (slug: string) => projects.find((p) => p.slug === slug);
