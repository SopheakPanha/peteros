# PeterOS

Peter Um's portfolio, built as a Windows 11–inspired desktop with a real-time 3D wallpaper. Visitors open apps, drag and snap windows, browse projects in File Explorer, and use a small portfolio terminal — while every project and page still has its own shareable URL.

**Stack:** Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · Motion · three.js / React Three Fiber · Lucide · Zustand

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build (what Vercel runs)
npm run start      # serve the production build
npm run build:static   # fully static site in /out (GitHub Pages, Netlify, S3…)
```

Node 20.9 or newer.

## Update your content

All personal content lives in `src/content/` — no component code needs to change.

| File | What's in it |
| --- | --- |
| `profile.ts` | Name, headline, About Me text, education, goals, contact links, resume path, site URL |
| `projects.ts` | Project write-ups (problem, features, architecture, challenges, screenshots, repo/demo links) |
| `skills.ts` | Skill categories shown in the Skills app and terminal |

Anything left as `null` or `[]` is **hidden from visitors**. While `npm run dev` is running, those empty spots show a dashed amber "Add this" hint so you can see what's missing. Nothing placeholder-y ever ships to production.

Things worth filling in first:

- `links.email`, `links.github`, `links.linkedin` — Contact gets copy buttons; the GitHub/LinkedIn shortcuts start opening your profiles (until then they show a "not linked yet" notice instead of a dead link).
- **Resume** — save your PDF as `public/resume.pdf` and set `links.resume: "/resume.pdf"`. The Resume app switches from its placeholder to an embedded viewer with Download and Open-in-new-tab.
- `education.school` / `graduation` / `coursework`.
- Per project: `problem`, `features`, `challenges`, `repo`, `demo`, and `screenshots` (put images in `public/projects/<slug>/`).
- `siteUrl` once deployed — used for canonical links, the sitemap and copyable project links.

## Deploy

**Vercel:** import the repo, accept the defaults. Done.
**Static hosts:** `npm run build:static` and upload `out/`.

## Shareable URLs

Each app and project is a real, pre-rendered page, so recruiters can link straight to it and search engines can read it:

`/` · `/projects` · `/projects/stackling` · `/projects/learnloo` · `/projects/cyberthreat-detector` · `/projects/kart-me` · `/projects/quant-trader-autopilot` · `/about` · `/skills` · `/resume` · `/contact` · `/terminal` · `/settings`

As visitors move between windows, the address bar follows the window in front.

## How it's put together

```
src/
  app/                  routes (each one opens the desktop with that app in front), SEO, sitemap
  content/              ← your content
  lib/
    apps.ts             app registry + File Explorer locations
    store.ts            window manager (open/focus/stack/minimize/maximize/snap, per-render store)
    settings.ts         persisted preferences (localStorage)
    sound.ts            optional synthesized UI sounds (off by default)
  components/
    os/                 Desktop, Window, Taskbar, StartMenu, desktop icons, launch actions
    apps/               Explorer, ProjectDetail, About, Skills, Resume, Contact, Terminal, Settings, Welcome
    wallpaper/          3D energy core (R3F + GLSL) and the CSS fallback
    ui/                 icons and small UI primitives
```

### Window management
Drag by the title bar, resize from any edge or corner, double-click the title bar to maximize. Drag to the left or right screen edge to snap to half the screen, or to the top edge to maximize; drag a snapped window away to restore it. Taskbar buttons open, focus, or minimize. Positions are remembered for the session. With a window title focused, arrow keys move it, Shift + arrows resize, Enter maximizes.

On phones, apps open full-screen and the taskbar keeps Projects, About, Resume and Contact one tap away.

### 3D wallpaper
- Loaded lazily after the desktop is interactive (three.js is not in the initial bundle).
- Quality tiers (high / medium on phones / low in Performance mode) plus automatic resolution step-down when frame time drops.
- Rendering pauses while a maximized window covers it.
- Falls back to a CSS-only core when WebGL is unavailable, fails, or is turned off in Settings.
- Respects `prefers-reduced-motion` (the scene freezes and UI animations are minimized).

### Accessibility
Every control is a real button or link with a label; Start menu supports arrow-key navigation and type-to-search; `/` opens search from anywhere; Escape closes Start; focus moves into newly opened windows; visible focus rings throughout.

### The terminal
A portfolio shell, not a system shell: it understands a fixed set of commands (`help`, `about`, `projects`, `skills`, `resume`, `contact`, `whoami`, `open`, `clear`) and never evaluates input.

## Fonts
Figtree (UI), Sora (display) and JetBrains Mono (terminal) are self-hosted from `src/fonts/` under the SIL Open Font License.
