"use client";

import { Search, Settings } from "lucide-react";
import { useEffect, useState } from "react";
import { APPS, type AppId } from "@/lib/apps";
import { useOS, useOSStore } from "@/lib/store";
import { play } from "@/lib/sound";
import { PeterOSLogo } from "@/components/ui/icons";
import { LaunchIcon, type LaunchKey } from "./launchables";

const PINNED: { app: AppId; key: LaunchKey; mobile: boolean }[] = [
  { app: "explorer", key: "explorer", mobile: false },
  { app: "projects", key: "projects", mobile: true },
  { app: "about", key: "about", mobile: true },
  { app: "resume", key: "resume", mobile: true },
  { app: "contact", key: "contact", mobile: true },
  { app: "terminal", key: "terminal", mobile: false },
];

export function Taskbar() {
  const store = useOSStore();
  const wins = useOS((s) => s.wins);
  const focused = useOS((s) => s.focused);
  const startOpen = useOS((s) => s.startOpen);

  const pinnedIds = new Set(PINNED.map((p) => p.app));
  const extra = wins.filter((w) => !pinnedIds.has(w.id));

  const activate = (id: AppId) => {
    play("click");
    const s = store.getState();
    s.setStart(false);
    // Explorer opened from the taskbar starts at home; Projects at the projects folder.
    if (!s.wins.some((w) => w.id === id)) {
      if (id === "explorer") return s.open(id, { location: { kind: "home" } });
      if (id === "projects") return s.open(id, { location: { kind: "projects" } });
    }
    s.taskbarActivate(id);
  };

  return (
    <nav
      aria-label="Taskbar"
      className="taskbar glass-bar fixed inset-x-0 bottom-2 z-[5000] mx-auto flex h-[52px] w-[min(100%-16px,1180px)] items-center justify-between rounded-2xl px-2"
    >
      {/* left spacer keeps the app group centered, Windows 11 style */}
      <div className="hidden w-40 md:block" />

      <ul className="flex min-w-0 items-center gap-0.5 sm:gap-1">
        <li>
          <TaskButton
            label="Start"
            active={startOpen}
            data-start-toggle=""
            aria-expanded={startOpen}
            aria-haspopup="dialog"
            onClick={() => store.getState().setStart(!startOpen)}
          >
            <PeterOSLogo width={24} height={24} />
          </TaskButton>
        </li>
        <li>
          <TaskButton
            label="Search"
            data-start-toggle=""
            onClick={() => store.getState().setStart(!startOpen, true)}
          >
            <Search size={20} strokeWidth={2} className="text-[var(--text)]" />
          </TaskButton>
        </li>
        <li aria-hidden="true" className="mx-1 h-6 w-px bg-white/10" />
        {PINNED.map(({ app, key, mobile }) => {
          const w = wins.find((x) => x.id === app);
          return (
            <li key={app} className={mobile ? "" : "max-md:hidden"}>
              <TaskButton
                label={APPS[app].title}
                running={!!w}
                focused={focused === app && !w?.minimized}
                onClick={() => activate(app)}
              >
                <LaunchIcon k={key} size={26} />
              </TaskButton>
            </li>
          );
        })}
        {extra.map((w) => (
          <li key={w.id}>
            <TaskButton
              label={APPS[w.id].title}
              running
              focused={focused === w.id && !w.minimized}
              onClick={() => activate(w.id)}
            >
              <LaunchIcon k={w.id as LaunchKey} size={26} />
            </TaskButton>
          </li>
        ))}
      </ul>

      <div className="flex w-auto items-center justify-end gap-1 md:w-40">
        <TaskButton
          label="Settings"
          running={wins.some((w) => w.id === "settings")}
          focused={focused === "settings"}
          className="max-sm:hidden"
          onClick={() => activate("settings")}
        >
          <Settings size={19} strokeWidth={1.9} className="text-[var(--text-dim)]" />
        </TaskButton>
        <Clock />
      </div>
    </nav>
  );
}

function TaskButton({
  label,
  running,
  focused,
  active,
  className = "",
  children,
  ...rest
}: {
  label: string;
  running?: boolean;
  focused?: boolean;
  active?: boolean;
  className?: string;
  children: React.ReactNode;
} & React.ButtonHTMLAttributes<HTMLButtonElement> & { [k: `data-${string}`]: string }) {
  return (
    <button
      type="button"
      aria-label={running ? `${label} (open)` : label}
      title={label}
      aria-pressed={focused || undefined}
      className={`task-btn group relative grid size-11 place-items-center rounded-xl transition-colors hover:bg-white/8 active:bg-white/5 focus-visible:outline-2 focus-visible:outline-[var(--cyan)] max-sm:size-10 ${
        focused || active ? "bg-white/[.09]" : ""
      } ${className}`}
      {...rest}
    >
      <span className="transition-transform duration-150 group-hover:-translate-y-px group-active:scale-90">{children}</span>
      {running && (
        <span
          aria-hidden="true"
          className={`absolute bottom-[3px] h-[3px] rounded-full transition-all duration-200 ${
            focused ? "w-4 bg-[var(--cyan)] shadow-[0_0_8px_var(--cyan)]" : "w-1.5 bg-[var(--text-dim)]"
          }`}
        />
      )}
    </button>
  );
}

function Clock() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    // Tick on the minute boundary, then every minute.
    let interval: ReturnType<typeof setInterval> | undefined;
    const t = setTimeout(
      () => {
        setNow(new Date());
        interval = setInterval(() => setNow(new Date()), 60_000);
      },
      60_000 - (Date.now() % 60_000),
    );
    return () => {
      clearTimeout(t);
      if (interval) clearInterval(interval);
    };
  }, []);

  const time = now?.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }) ?? "";
  const date = now?.toLocaleDateString([], { month: "numeric", day: "numeric", year: "numeric" }) ?? "";
  const full = now?.toLocaleString([], { dateStyle: "full", timeStyle: "short" }) ?? "";

  return (
    <time
      dateTime={now?.toISOString()}
      title={full}
      className="flex min-w-[72px] flex-col items-end rounded-lg px-2 py-1 text-right text-[12px] leading-[1.3] tabular-nums text-[var(--text)]"
      suppressHydrationWarning
    >
      <span>{time}</span>
      <span className="text-[var(--text-dim)] max-sm:hidden">{date}</span>
    </time>
  );
}
