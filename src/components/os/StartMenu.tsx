"use client";

import { AnimatePresence, motion } from "motion/react";
import { Search, Settings } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { profile } from "@/content/profile";
import { useOS, useOSStore } from "@/lib/store";
import { useMotionLevel } from "@/lib/settings";
import { LAUNCHABLES, LaunchIcon, useLaunch, type LaunchKey, type Launchable } from "./launchables";

const PINNED: LaunchKey[] = ["about", "projects", "skills", "resume", "contact", "terminal", "github", "linkedin"];
const RECOMMENDED: LaunchKey[] = ["project:fibi", "project:nova-capture", "project:chess-coach"];
const COLS = 4;

function search(q: string): Launchable[] {
  const t = q.trim().toLowerCase();
  if (!t) return [];
  const all = Object.values(LAUNCHABLES);
  const score = (l: Launchable) => {
    const title = l.title.toLowerCase();
    if (title.startsWith(t)) return 3;
    if (title.includes(t)) return 2;
    if (l.keywords.some((k) => k.toLowerCase().includes(t)) || l.subtitle.toLowerCase().includes(t)) return 1;
    return 0;
  };
  return all
    .map((l) => [l, score(l)] as const)
    .filter(([, s]) => s > 0)
    .sort((a, b) => b[1] - a[1])
    .map(([l]) => l)
    .slice(0, 8);
}

export function StartMenu() {
  const open = useOS((s) => s.startOpen);
  const focusSearch = useOS((s) => s.startFocusSearch);
  const store = useOSStore();
  const motionLevel = useMotionLevel();
  const launch = useLaunch();
  const panel = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [q, setQ] = useState("");
  const [sel, setSel] = useState(0);
  const results = useMemo(() => search(q), [q]);

  const close = () => store.getState().setStart(false);

  useEffect(() => {
    if (!open) {
      setQ("");
      setSel(0);
      return;
    }
    // Focus search when opened from the search button, otherwise the first pinned app.
    const id = requestAnimationFrame(() => {
      if (focusSearch) input.current?.focus();
      else panel.current?.querySelector<HTMLElement>("[data-start-item]")?.focus();
    });
    const onDown = (e: PointerEvent) => {
      const t = e.target as HTMLElement;
      if (panel.current?.contains(t) || t.closest("[data-start-toggle]")) return;
      close();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        close();
        document.querySelector<HTMLElement>("[data-start-toggle]")?.focus();
      }
    };
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("keydown", onKey);
    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("keydown", onKey);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, focusSearch]);

  const run = (k: LaunchKey) => {
    close();
    launch(k);
  };

  /** Arrow-key navigation across the menu's items (grid-aware for pinned apps). */
  const onPanelKey = (e: React.KeyboardEvent) => {
    const target = e.target as HTMLElement;
    if (target === input.current) {
      if (e.key === "ArrowDown" && results.length) {
        e.preventDefault();
        setSel((s) => Math.min(s + 1, results.length - 1));
      } else if (e.key === "ArrowUp" && results.length) {
        e.preventDefault();
        setSel((s) => Math.max(s - 1, 0));
      } else if (e.key === "Enter" && results[sel]) {
        e.preventDefault();
        run(results[sel].key);
      } else if (e.key === "ArrowDown" && !q) {
        e.preventDefault();
        panel.current?.querySelector<HTMLElement>("[data-start-item]")?.focus();
      }
      return;
    }
    const items = Array.from(panel.current?.querySelectorAll<HTMLElement>("[data-start-item]") ?? []);
    const i = items.indexOf(target);
    if (i < 0) {
      // Typing anywhere in the menu jumps to search.
      if (e.key.length === 1 && !e.metaKey && !e.ctrlKey) input.current?.focus();
      return;
    }
    const inGrid = i < PINNED.length;
    let next = i;
    if (e.key === "ArrowRight") next = i + 1;
    else if (e.key === "ArrowLeft") next = i - 1;
    else if (e.key === "ArrowDown") next = inGrid ? (i + COLS < PINNED.length ? i + COLS : PINNED.length) : i + 1;
    else if (e.key === "ArrowUp") next = inGrid ? i - COLS : i === PINNED.length ? PINNED.length - COLS : i - 1;
    else if (e.key.length === 1 && !e.metaKey && !e.ctrlKey) {
      input.current?.focus();
      return;
    } else return;
    e.preventDefault();
    if (next < 0) input.current?.focus();
    else items[Math.min(next, items.length - 1)]?.focus();
  };

  const reduced = motionLevel === "reduced";

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          ref={panel}
          role="dialog"
          aria-label="Start"
          onKeyDown={onPanelKey}
          className="start-menu glass-panel fixed bottom-[70px] left-1/2 z-[6000] flex max-h-[calc(100dvh-90px)] w-[min(640px,calc(100vw-16px))] -translate-x-1/2 flex-col overflow-hidden rounded-2xl max-md:bottom-[66px]"
          initial={reduced ? { opacity: 0 } : { opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduced ? { opacity: 0 } : { opacity: 0, y: 30, transition: { duration: 0.13 } }}
          transition={reduced ? { duration: 0.01 } : { type: "spring", stiffness: 520, damping: 40 }}
        >
          <div className="px-6 pt-6 pb-2 max-sm:px-4 max-sm:pt-4">
            <label className="flex h-10 items-center gap-3 rounded-full border border-white/10 bg-[#0B0806]/70 px-4 focus-within:border-[var(--cyan)]/70 focus-within:shadow-[0_0_0_3px_color-mix(in_srgb,var(--cyan)_15%,transparent)]">
              <Search size={16} className="text-[var(--text-dim)]" aria-hidden="true" />
              <span className="sr-only">Search apps and projects</span>
              <input
                ref={input}
                value={q}
                onChange={(e) => {
                  setQ(e.target.value);
                  setSel(0);
                }}
                role="combobox"
                aria-expanded={results.length > 0}
                aria-controls="start-results"
                aria-activedescendant={results[sel] ? `start-r-${sel}` : undefined}
                placeholder="Search apps, projects and settings"
                className="h-full min-w-0 flex-1 bg-transparent text-[14px] text-[var(--text)] placeholder:text-[var(--text-faint)] outline-none"
              />
            </label>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto px-6 pb-4 max-sm:px-3">
            {q ? (
              <section aria-label="Search results" className="pt-3">
                {results.length ? (
                  <ul id="start-results" role="listbox" className="flex flex-col gap-0.5">
                    {results.map((r, i) => (
                      <li key={r.key} id={`start-r-${i}`} role="option" aria-selected={i === sel}>
                        <button
                          type="button"
                          tabIndex={-1}
                          onMouseEnter={() => setSel(i)}
                          onClick={() => run(r.key)}
                          className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left transition-colors ${
                            i === sel ? "bg-white/[.08]" : "hover:bg-white/[.05]"
                          }`}
                        >
                          <LaunchIcon k={r.key} size={32} />
                          <span className="min-w-0">
                            <span className="block truncate text-[14px] text-[var(--text)]">{r.title}</span>
                            <span className="block truncate text-[12px] text-[var(--text-dim)]">{r.subtitle}</span>
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="px-3 py-8 text-center text-[13px] text-[var(--text-dim)]">
                    Nothing matches “{q}”. Try “projects”, “resume” or a technology like “TypeScript”.
                  </p>
                )}
              </section>
            ) : (
              <>
                <section aria-labelledby="start-pinned" className="pt-3">
                  <h3 id="start-pinned" className="mb-2 px-2 text-[13px] font-semibold text-[var(--text)]">
                    Pinned
                  </h3>
                  <ul className="grid grid-cols-4 gap-1">
                    {PINNED.map((k) => (
                      <li key={k}>
                        <button
                          type="button"
                          data-start-item=""
                          onClick={() => run(k)}
                          className="flex w-full flex-col items-center gap-2 rounded-lg px-1 py-3 transition-colors hover:bg-white/[.06] focus-visible:bg-white/[.06] focus-visible:outline-2 focus-visible:outline-[var(--cyan)]"
                        >
                          <LaunchIcon k={k} size={38} />
                          <span className="text-[12px] text-[var(--text)]">{LAUNCHABLES[k].title}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </section>

                <section aria-labelledby="start-rec" className="pt-4">
                  <h3 id="start-rec" className="mb-2 px-2 text-[13px] font-semibold text-[var(--text)]">
                    Recommended
                  </h3>
                  <ul className="grid grid-cols-1 gap-1 sm:grid-cols-2">
                    {RECOMMENDED.map((k) => (
                      <li key={k} className="min-w-0">
                        <button
                          type="button"
                          data-start-item=""
                          onClick={() => run(k)}
                          className="flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left transition-colors hover:bg-white/[.06] focus-visible:bg-white/[.06] focus-visible:outline-2 focus-visible:outline-[var(--cyan)]"
                        >
                          <LaunchIcon k={k} size={30} />
                          <span className="min-w-0">
                            <span className="block truncate text-[13px] text-[var(--text)]">{LAUNCHABLES[k].title}</span>
                            <span className="block truncate text-[12px] text-[var(--text-dim)]">{LAUNCHABLES[k].subtitle}</span>
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </section>
              </>
            )}
          </div>

          <footer className="flex items-center justify-between gap-3 border-t border-white/[.07] bg-[#080504]/50 px-6 py-3.5 max-sm:px-4">
            <button
              type="button"
              data-start-item=""
              onClick={() => run("about")}
              className="flex min-w-0 items-center gap-3 rounded-lg px-2 py-1.5 text-left hover:bg-white/[.06] focus-visible:outline-2 focus-visible:outline-[var(--cyan)]"
            >
              <span
                aria-hidden="true"
                className="grid size-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-[var(--cyan)] to-[var(--violet)] text-[13px] font-semibold text-[#090605]"
              >
                PU
              </span>
              <span className="min-w-0">
                <span className="block truncate text-[13px] font-medium text-[var(--text)]">{profile.name}</span>
                <span className="block truncate text-[12px] text-[var(--text-dim)]">{profile.role}</span>
                <span className="block truncate text-[12px] text-[var(--text-dim)]">{profile.aspiration}</span>
              </span>
            </button>
            <button
              type="button"
              data-start-item=""
              aria-label="Settings"
              title="Settings"
              onClick={() => run("settings")}
              className="grid size-10 place-items-center rounded-lg text-[var(--text-dim)] hover:bg-white/[.06] hover:text-[var(--text)] focus-visible:outline-2 focus-visible:outline-[var(--cyan)]"
            >
              <Settings size={18} />
            </button>
          </footer>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
