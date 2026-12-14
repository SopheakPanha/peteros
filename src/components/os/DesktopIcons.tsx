"use client";

import { useEffect, useRef, useState } from "react";
import { LAUNCHABLES, LaunchIcon, useLaunch, type LaunchKey } from "./launchables";

const ICONS: LaunchKey[] = [
  "thispc",
  "explorer",
  "projects",
  "about",
  "skills",
  "resume",
  "contact",
  "terminal",
  "settings",
  "github",
];

export function DesktopIcons() {
  const launch = useLaunch();
  const [selected, setSelected] = useState<LaunchKey | null>(null);
  const list = useRef<HTMLUListElement>(null);

  // Clicking empty desktop clears the selection.
  useEffect(() => {
    const onDown = (e: PointerEvent) => {
      if (!(e.target as HTMLElement).closest("[data-desktop-icon]")) setSelected(null);
    };
    window.addEventListener("pointerdown", onDown);
    return () => window.removeEventListener("pointerdown", onDown);
  }, []);

  const onKey = (e: React.KeyboardEvent<HTMLUListElement>) => {
    const items = Array.from(list.current?.querySelectorAll<HTMLButtonElement>("[data-desktop-icon]") ?? []);
    const i = items.indexOf(document.activeElement as HTMLButtonElement);
    if (i < 0) return;
    // Icons flow top-to-bottom in columns; read the column height from layout.
    const perCol = Math.max(1, items.filter((el) => el.offsetLeft === items[0].offsetLeft).length);
    const move: Record<string, number> = { ArrowDown: 1, ArrowUp: -1, ArrowRight: perCol, ArrowLeft: -perCol };
    const d = move[e.key];
    if (d === undefined) return;
    e.preventDefault();
    const next = items[Math.min(Math.max(i + d, 0), items.length - 1)];
    next.focus();
    setSelected(next.dataset.desktopIcon as LaunchKey);
  };

  return (
    <ul
      ref={list}
      aria-label="Desktop shortcuts"
      onKeyDown={onKey}
      className="desktop-icons absolute inset-x-0 top-0 grid content-start gap-1 p-3 max-md:grid-cols-4 max-md:gap-y-3 max-md:px-4 max-md:pt-6 md:bottom-[68px] md:w-max md:grid-flow-col md:grid-rows-[repeat(auto-fill,96px)]"
    >
      {ICONS.map((k) => {
        const item = LAUNCHABLES[k];
        const isSel = selected === k;
        return (
          <li key={k} className="md:w-[88px]">
            <button
              type="button"
              data-desktop-icon={k}
              aria-label={`Open ${item.title}`}
              title={item.subtitle}
              onClick={() => {
                setSelected(k);
                launch(k);
              }}
              className={`desktop-icon group flex h-[92px] w-full flex-col items-center justify-start gap-1.5 rounded-lg border px-1 pt-2 text-center outline-none transition-colors focus-visible:border-[var(--cyan)]/70 ${
                isSel
                  ? "border-white/15 bg-white/[.12]"
                  : "border-transparent hover:border-white/10 hover:bg-white/[.07]"
              }`}
            >
              <span className="grid size-12 place-items-center transition-transform duration-150 group-active:scale-90">
                <LaunchIcon k={k} size={42} />
              </span>
              <span className="desktop-label line-clamp-2 text-[12px] leading-tight text-white">{item.title}</span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
