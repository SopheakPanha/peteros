"use client";

import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { X } from "lucide-react";
import { useEffect, type ReactNode } from "react";
import { profile } from "@/content/profile";
import { APPS, LOCATION_ROOT, locationRoute, locationTitle, type AppId, type AppProps, type Location } from "@/lib/apps";
import { MOBILE_QUERY, OSProvider, useOS, useOSStore, type Win } from "@/lib/store";
import { THEMES, useMotionLevel, useSettings } from "@/lib/settings";
import { Wallpaper } from "@/components/wallpaper/Wallpaper";
import { About } from "@/components/apps/About";
import { Contact } from "@/components/apps/Contact";
import { Explorer, explorerIcon } from "@/components/apps/Explorer";
import { Resume } from "@/components/apps/Resume";
import { SettingsApp } from "@/components/apps/Settings";
import { Skills } from "@/components/apps/Skills";
import { Terminal } from "@/components/apps/Terminal";
import { Welcome } from "@/components/apps/Welcome";
import { DesktopIcons } from "./DesktopIcons";
import { LaunchIcon, type LaunchKey } from "./launchables";
import { StartMenu } from "./StartMenu";
import { Taskbar } from "./Taskbar";
import { Window } from "./Window";

export type DesktopSeed = { app: AppId; props?: AppProps } | null;

export function Desktop({ seed, syncUrl = true }: { seed: DesktopSeed; syncUrl?: boolean }) {
  return (
    <OSProvider seed={seed ? { id: seed.app, props: seed.props } : null}>
      <Shell hasSeed={!!seed} syncUrl={syncUrl} />
    </OSProvider>
  );
}

function windowLocation(w: Win): Location {
  return w.props.location ?? LOCATION_ROOT[w.id as "explorer" | "projects"] ?? { kind: "home" };
}

function windowRoute(w: Win): string | null {
  if (w.id === "explorer" || w.id === "projects") return locationRoute(windowLocation(w));
  return APPS[w.id].route;
}

function windowTitle(w: Win): string {
  if (w.id === "explorer" || w.id === "projects") {
    const t = locationTitle(windowLocation(w));
    return w.id === "explorer" && t === "Peter" ? "File Explorer" : t;
  }
  return APPS[w.id].title;
}

function AppContent({ win }: { win: Win }): ReactNode {
  switch (win.id) {
    case "explorer":
    case "projects":
      return <Explorer appId={win.id} location={windowLocation(win)} />;
    case "about":
      return <About />;
    case "skills":
      return <Skills />;
    case "resume":
      return <Resume />;
    case "contact":
      return <Contact />;
    case "terminal":
      return <Terminal />;
    case "settings":
      return <SettingsApp />;
    case "welcome":
      return <Welcome />;
  }
}

function Shell({ hasSeed, syncUrl }: { hasSeed: boolean; syncUrl: boolean }) {
  const store = useOSStore();
  const wins = useOS((s) => s.wins);
  const motionLevel = useMotionLevel();
  const performance = useSettings((s) => s.performance);

  // Settings are restored after hydration so server and client markup agree.
  useEffect(() => {
    Promise.resolve(useSettings.persist.rehydrate()).then(() => {
      const st = useSettings.getState();
      if (!st.welcomed) {
        if (!hasSeed) store.getState().open("welcome");
        st.set({ welcomed: true });
      }
    });
  }, [hasSeed, store]);

  // Phone layout switch.
  useEffect(() => {
    const mq = window.matchMedia(MOBILE_QUERY);
    const update = () => store.getState().setMobile(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, [store]);

  // Expose preferences to CSS.
  useEffect(() => {
    document.documentElement.dataset.perf = String(performance);
    document.documentElement.dataset.motion = motionLevel;
  }, [performance, motionLevel]);

  // The chosen theme also tints buttons, focus rings and highlights.
  const themeKey = useSettings((s) => s.theme);
  useEffect(() => {
    const t = THEMES[themeKey] ?? THEMES.blueshift;
    const root = document.documentElement.style;
    root.setProperty("--cyan", t.accent);
    root.setProperty("--violet", t.accent2);
  }, [themeKey]);

  // Keep the address bar and tab title pointing at the app in front, so any view can be shared.
  useEffect(() => {
    return store.subscribe((s) => {
      const top = [...s.z].reverse().map((id) => s.wins.find((w) => w.id === id)).find((w) => w && !w.minimized);
      const route = (top && windowRoute(top)) || "/";
      if (syncUrl && window.location.pathname !== route) {
        try {
          window.history.replaceState(window.history.state, "", route);
        } catch {
          /* sandboxed frames may refuse URL changes */
        }
      }
      document.title = top && top.id !== "welcome" ? `${windowTitle(top)} — PeterOS` : `PeterOS — ${profile.name}`;
    });
  }, [store, syncUrl]);

  // "/" opens Start search from anywhere that isn't a text field.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (e.key === "/" && !/input|textarea|select/i.test(t.tagName) && !t.isContentEditable) {
        e.preventDefault();
        store.getState().setStart(true, true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [store]);

  return (
    <MotionConfig reducedMotion={motionLevel === "reduced" ? "always" : "user"}>
      <h1 className="sr-only">
        {profile.name} — {profile.headline}
      </h1>
      <Wallpaper />
      <main id="desktop" className="fixed inset-0 overflow-hidden" aria-label="PeterOS desktop">
        <DesktopIcons />
        <AnimatePresence>
          {wins.map((w) => (
            <Window
              key={w.id}
              win={w}
              title={windowTitle(w)}
              icon={
                w.id === "explorer" || w.id === "projects" ? (
                  explorerIcon(w.id)
                ) : (
                  <LaunchIcon k={w.id as LaunchKey} size={18} />
                )
              }
            >
              <AppContent win={w} />
            </Window>
          ))}
        </AnimatePresence>
      </main>
      <StartMenu />
      <Taskbar />
      <Toasts />
    </MotionConfig>
  );
}

function Toasts() {
  const toasts = useOS((s) => s.toasts);
  const store = useOSStore();
  return (
    <div aria-live="polite" className="pointer-events-none fixed right-3 bottom-[72px] z-[7000] flex w-[min(360px,calc(100vw-24px))] flex-col gap-2">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            layout
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 30 }}
            className="glass-panel pointer-events-auto flex items-start gap-3 rounded-xl px-4 py-3 text-[13px] text-[var(--text)]"
          >
            <span aria-hidden="true" className="mt-1.5 size-1.5 shrink-0 rounded-full bg-[var(--cyan)] shadow-[0_0_8px_var(--cyan)]" />
            <p className="flex-1 leading-relaxed">{t.text}</p>
            <button
              type="button"
              aria-label="Dismiss"
              onClick={() => store.getState().dismissToast(t.id)}
              className="-mr-1 grid size-6 place-items-center rounded text-[var(--text-dim)] hover:bg-white/10"
            >
              <X size={14} />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
