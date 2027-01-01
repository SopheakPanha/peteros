"use client";

import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ChevronRight,
  FileText,
  HardDrive,
  Home,
  LayoutGrid,
  List,
  Monitor,
  Search,
  X,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { projects } from "@/content/projects";
import { locationTitle, locationTrail, sameLocation, type AppId, type Location } from "@/lib/apps";
import { useOSStore } from "@/lib/store";
import { play } from "@/lib/sound";
import { AppTile, FolderIcon, glyphs } from "@/components/ui/icons";
import { LaunchIcon, useLaunch, type LaunchKey } from "@/components/os/launchables";
import { ProjectCards } from "./ProjectCards";
import { ProjectDetail } from "./ProjectDetail";

type Item = {
  id: string;
  name: string;
  type: string;
  detail: string;
  icon: (size: number) => ReactNode;
  open: () => void;
};

const VIEW_KEY = "peteros.explorer.view";

export function Explorer({ appId, location }: { appId: AppId; location: Location }) {
  const store = useOSStore();
  const launch = useLaunch();
  const [back, setBack] = useState<Location[]>([]);
  const [fwd, setFwd] = useState<Location[]>([]);
  const [query, setQuery] = useState("");
  const [view, setView] = useState<"grid" | "list">("grid");
  const last = useRef(location);
  const main = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      const v = localStorage.getItem(VIEW_KEY);
      if (v === "grid" || v === "list") setView(v);
    } catch {}
  }, []);

  // Locations can also change from outside (desktop icons, Start, terminal).
  useEffect(() => {
    if (!sameLocation(last.current, location)) {
      setBack((b) => [...b, last.current]);
      setFwd([]);
      last.current = location;
      setQuery("");
      main.current?.scrollTo({ top: 0 });
    }
  }, [location]);

  const go = (loc: Location, mode: "push" | "back" | "fwd" = "push") => {
    if (sameLocation(loc, location)) return;
    play("click");
    if (mode === "push") {
      setBack((b) => [...b, location]);
      setFwd([]);
    }
    last.current = loc;
    setQuery("");
    store.getState().setProps(appId, { location: loc });
    main.current?.scrollTo({ top: 0 });
  };
  const goBack = () => {
    const prev = back[back.length - 1];
    if (!prev) return;
    setBack((b) => b.slice(0, -1));
    setFwd((f) => [location, ...f]);
    go(prev, "back");
  };
  const goFwd = () => {
    const next = fwd[0];
    if (!next) return;
    setFwd((f) => f.slice(1));
    setBack((b) => [...b, location]);
    go(next, "fwd");
  };
  const trail = locationTrail(location);
  const parent = trail.length > 1 ? trail[trail.length - 2] : null;

  const setViewMode = (v: "grid" | "list") => {
    setView(v);
    try {
      localStorage.setItem(VIEW_KEY, v);
    } catch {}
  };

  /* ------------------------------ items ------------------------------ */
  const folder = (loc: Location, type: string, detail: string, badge?: "code" | "doc" | "user" | "star"): Item => ({
    id: JSON.stringify(loc),
    name: locationTitle(loc),
    type,
    detail,
    icon: (s) => <FolderIcon size={s} badge={badge} />,
    open: () => go(loc),
  });
  const shortcut = (k: LaunchKey, name: string, type: string, detail: string): Item => ({
    id: k,
    name,
    type,
    detail,
    icon: (s) => <LaunchIcon k={k} size={s * 0.8} />,
    open: () => launch(k),
  });

  const projectItems: Item[] = projects.map((p) => ({
    id: p.slug,
    name: p.name,
    type: `${p.kind} folder`,
    detail: p.tech.length ? p.tech.join(", ") : p.tagline,
    icon: (s) => <FolderIcon size={s} badge={p.featured ? "star" : "code"} />,
    open: () => go({ kind: "project", slug: p.slug }),
  }));

  const resumeItem: Item = {
    id: "resume",
    name: "Resume.pdf",
    type: "PDF document",
    detail: "Opens in the Resume viewer",
    icon: (s) => <AppTile tone="rose" size={s * 0.8} icon={FileText} />,
    open: () => launch("resume"),
  };

  const itemsFor = (loc: Location): Item[] => {
    switch (loc.kind) {
      case "thispc":
        return [
          folder({ kind: "home" }, "User folder", "Peter's files", "user"),
          folder({ kind: "projects" }, "File folder", `${projects.length} projects`, "code"),
          folder({ kind: "documents" }, "File folder", "Resume", "doc"),
        ];
      case "home":
        return [
          folder({ kind: "projects" }, "File folder", `${projects.length} projects`, "code"),
          folder({ kind: "documents" }, "File folder", "Resume", "doc"),
          shortcut("about", "About Me", "Shortcut", "Background, interests and goals"),
          shortcut("skills", "Skills", "Shortcut", "Languages and tools"),
          shortcut("contact", "Contact", "Shortcut", "Ways to get in touch"),
          shortcut("terminal", "Terminal", "Shortcut", "Portfolio shell"),
        ];
      case "projects":
        return projectItems;
      case "documents":
        return [resumeItem];
      case "project":
        return [];
    }
  };

  const allItems = useMemo(
    () => [...projectItems, resumeItem, ...itemsFor({ kind: "home" }).filter((i) => !i.id.startsWith("{"))],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const q = query.trim().toLowerCase();
  const items = q
    ? allItems.filter((i) => `${i.name} ${i.type} ${i.detail}`.toLowerCase().includes(q))
    : itemsFor(location);

  // Featured projects show as picture cards; the rest stay folders below them.
  const showCards = location.kind === "projects" && !q && view === "grid";
  const tiles = showCards ? items.filter((i) => !projects.find((p) => p.slug === i.id)?.featured) : items;

  const sidebar: { loc: Location; icon: ReactNode }[] = [
    { loc: { kind: "home" }, icon: <Home size={16} /> },
    { loc: { kind: "thispc" }, icon: <Monitor size={16} /> },
    { loc: { kind: "projects" }, icon: <FolderIcon size={18} badge="code" /> },
    { loc: { kind: "documents" }, icon: <FolderIcon size={18} badge="doc" /> },
  ];

  const isProject = location.kind === "project" && !q;
  const project = location.kind === "project" ? projects.find((p) => p.slug === location.slug) : undefined;

  return (
    <div className="@container flex h-full flex-col">
      {/* Command bar */}
      <div className="flex shrink-0 items-center gap-1.5 border-b border-white/[.06] px-2 py-2 @md:gap-2 @md:px-3">
        <NavBtn label="Back" disabled={!back.length} onClick={goBack}>
          <ArrowLeft size={16} />
        </NavBtn>
        <NavBtn label="Forward" disabled={!fwd.length} onClick={goFwd}>
          <ArrowRight size={16} />
        </NavBtn>
        <NavBtn label="Up one level" disabled={!parent} onClick={() => parent && go(parent)}>
          <ArrowUp size={16} />
        </NavBtn>

        <nav
          aria-label="Address"
          className="flex h-8 min-w-0 flex-1 items-center gap-0.5 overflow-x-auto rounded-md border border-white/[.08] bg-[#0B0806]/60 px-1.5 text-[13px] [scrollbar-width:none]"
        >
          <HardDrive size={14} className="mx-1 shrink-0 text-[var(--text-dim)]" aria-hidden="true" />
          {trail.map((loc, i) => {
            const lastCrumb = i === trail.length - 1;
            return (
              <span key={i} className="flex shrink-0 items-center">
                {i > 0 && <ChevronRight size={13} className="text-[var(--text-faint)]" aria-hidden="true" />}
                <button
                  type="button"
                  aria-current={lastCrumb ? "page" : undefined}
                  onClick={() => go(loc)}
                  className={`rounded px-1.5 py-0.5 hover:bg-white/[.08] focus-visible:outline-2 focus-visible:outline-[var(--cyan)] ${
                    lastCrumb ? "text-[var(--text)]" : "text-[var(--text-dim)]"
                  }`}
                >
                  {locationTitle(loc)}
                </button>
              </span>
            );
          })}
        </nav>

        <label className="relative hidden h-8 w-52 items-center @2xl:flex">
          <Search size={14} className="pointer-events-none absolute left-2.5 text-[var(--text-dim)]" aria-hidden="true" />
          <span className="sr-only">Search files and projects</span>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Escape" && query && (e.stopPropagation(), setQuery(""))}
            placeholder={`Search ${locationTitle(location)}`}
            className="h-full w-full rounded-md border border-white/[.08] bg-[#0B0806]/60 pr-7 pl-8 text-[13px] text-[var(--text)] placeholder:text-[var(--text-faint)] outline-none focus:border-[var(--cyan)]/60"
          />
          {query && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => setQuery("")}
              className="absolute right-1 grid size-6 place-items-center rounded text-[var(--text-dim)] hover:bg-white/10"
            >
              <X size={13} />
            </button>
          )}
        </label>
      </div>

      <div className="flex min-h-0 flex-1">
        {/* Sidebar */}
        <aside aria-label="Navigation" className="hidden w-48 shrink-0 flex-col gap-0.5 border-r border-white/[.06] p-2 @3xl:flex">
          {sidebar.map(({ loc, icon }) => {
            const active =
              sameLocation(loc, location) || (loc.kind === "projects" && location.kind === "project");
            return (
              <button
                key={loc.kind}
                type="button"
                onClick={() => go(loc)}
                aria-current={active ? "location" : undefined}
                className={`relative flex h-8 items-center gap-2.5 rounded-md px-2.5 text-left text-[13px] transition-colors focus-visible:outline-2 focus-visible:outline-[var(--cyan)] ${
                  active ? "bg-white/[.08] text-[var(--text)]" : "text-[var(--text-dim)] hover:bg-white/[.05] hover:text-[var(--text)]"
                }`}
              >
                {active && <span aria-hidden="true" className="absolute left-0 h-4 w-[3px] rounded-full bg-[var(--cyan)]" />}
                <span className="grid w-5 place-items-center">{icon}</span>
                {locationTitle(loc)}
              </button>
            );
          })}
          <p className="mt-4 mb-1 px-2.5 text-[12px] text-[var(--text-faint)]">Projects</p>
          {projects.map((p) => {
            const active = location.kind === "project" && location.slug === p.slug;
            return (
              <button
                key={p.slug}
                type="button"
                onClick={() => go({ kind: "project", slug: p.slug })}
                aria-current={active ? "location" : undefined}
                className={`flex h-8 items-center gap-2.5 truncate rounded-md px-2.5 text-left text-[13px] transition-colors focus-visible:outline-2 focus-visible:outline-[var(--cyan)] ${
                  active ? "bg-white/[.08] text-[var(--text)]" : "text-[var(--text-dim)] hover:bg-white/[.05] hover:text-[var(--text)]"
                }`}
              >
                <FolderIcon size={18} badge={p.featured ? "star" : "code"} />
                <span className="truncate">{p.name}</span>
              </button>
            );
          })}
        </aside>

        {/* Main */}
        <div ref={main} className="min-w-0 flex-1 overflow-y-auto">
          {isProject && project ? (
            <ProjectDetail project={project} onOpenProject={(slug) => go({ kind: "project", slug })} />
          ) : (
            <div className="p-3 @md:p-5">
              {/* mobile/narrow search */}
              <label className="relative mb-3 flex h-9 items-center @2xl:hidden">
                <Search size={14} className="pointer-events-none absolute left-3 text-[var(--text-dim)]" aria-hidden="true" />
                <span className="sr-only">Search files and projects</span>
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={`Search ${locationTitle(location)}`}
                  className="h-full w-full rounded-md border border-white/[.08] bg-[#0B0806]/60 pl-8 text-[13px] text-[var(--text)] placeholder:text-[var(--text-faint)] outline-none focus:border-[var(--cyan)]/60"
                />
              </label>

              <div className="mb-3 flex items-center justify-between gap-3">
                <h3 className="font-display text-[15px] font-semibold text-[var(--text)]">
                  {q ? `Results for “${query.trim()}”` : locationTitle(location)}
                </h3>
                <div role="radiogroup" aria-label="View" className="flex rounded-md border border-white/[.08] p-0.5">
                  <ViewBtn label="Grid view" active={view === "grid"} onClick={() => setViewMode("grid")}>
                    <LayoutGrid size={14} />
                  </ViewBtn>
                  <ViewBtn label="List view" active={view === "list"} onClick={() => setViewMode("list")}>
                    <List size={15} />
                  </ViewBtn>
                </div>
              </div>

              {showCards && (
                <>
                  <p className="mb-4 max-w-[60ch] text-[13px] text-[var(--text-dim)]">
                    Open one to watch a demo and read about the problem, how it&apos;s built and the decisions behind it.
                  </p>
                  <ProjectCards
                    onOpen={(slug) => go({ kind: "project", slug })}
                    className="mb-5 @md:grid-cols-2 @6xl:grid-cols-4"
                  />
                  {tiles.length > 0 && <h4 className="mb-2 text-[13px] font-medium text-[var(--text-dim)]">More</h4>}
                </>
              )}

              {items.length === 0 ? (
                <p className="py-14 text-center text-[13px] text-[var(--text-dim)]">
                  No files match “{query.trim()}”. Try a project name or a technology such as “Lua”.
                </p>
              ) : view === "grid" ? (
                <ul className="grid grid-cols-[repeat(auto-fill,minmax(132px,1fr))] gap-2">
                  {tiles.map((it) => (
                    <li key={it.id}>
                      <button
                        type="button"
                        onClick={it.open}
                        title={it.detail}
                        className="group flex w-full flex-col items-center gap-2 rounded-lg border border-transparent px-2 pt-3 pb-2.5 text-center transition-colors hover:border-white/[.08] hover:bg-white/[.05] focus-visible:border-[var(--cyan)]/60 focus-visible:bg-white/[.05] focus-visible:outline-none"
                      >
                        <span className="grid h-16 place-items-center transition-transform duration-150 group-active:scale-95">
                          {it.icon(64)}
                        </span>
                        <span className="line-clamp-2 text-[13px] leading-snug text-[var(--text)]">{it.name}</span>
                        <span className="line-clamp-1 text-[12px] text-[var(--text-faint)]">{it.type}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <div role="table" aria-label={locationTitle(location)} className="text-[13px]">
                  <div role="row" className="grid grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] gap-3 border-b border-white/[.06] px-3 pb-2 text-[12px] text-[var(--text-faint)] @xl:grid-cols-[minmax(0,1.4fr)_minmax(0,.8fr)_minmax(0,1.4fr)]">
                    <span role="columnheader">Name</span>
                    <span role="columnheader">Type</span>
                    <span role="columnheader" className="hidden @xl:block">
                      Details
                    </span>
                  </div>
                  {items.map((it) => (
                    <button
                      key={it.id}
                      role="row"
                      type="button"
                      onClick={it.open}
                      className="grid w-full grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] items-center gap-3 rounded-md px-3 py-1.5 text-left transition-colors hover:bg-white/[.05] focus-visible:bg-white/[.06] focus-visible:outline-2 focus-visible:outline-[var(--cyan)] @xl:grid-cols-[minmax(0,1.4fr)_minmax(0,.8fr)_minmax(0,1.4fr)]"
                    >
                      <span role="cell" className="flex min-w-0 items-center gap-2.5 text-[var(--text)]">
                        <span className="grid size-7 shrink-0 place-items-center">{it.icon(26)}</span>
                        <span className="truncate">{it.name}</span>
                      </span>
                      <span role="cell" className="truncate text-[var(--text-dim)]">
                        {it.type}
                      </span>
                      <span role="cell" className="hidden truncate text-[var(--text-dim)] @xl:block">
                        {it.detail}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <footer className="flex h-7 shrink-0 items-center border-t border-white/[.06] px-3 text-[12px] text-[var(--text-faint)]">
        {isProject ? `${project?.name ?? ""} folder` : `${items.length} ${items.length === 1 ? "item" : "items"}`}
      </footer>
    </div>
  );
}

function NavBtn({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string;
  disabled?: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className="grid size-8 shrink-0 place-items-center rounded-md text-[var(--text)] transition-colors hover:bg-white/[.08] focus-visible:outline-2 focus-visible:outline-[var(--cyan)] disabled:text-[var(--text-faint)] disabled:hover:bg-transparent"
    >
      {children}
    </button>
  );
}

function ViewBtn({ label, active, onClick, children }: { label: string; active: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={active}
      aria-label={label}
      title={label}
      onClick={onClick}
      className={`grid size-7 place-items-center rounded transition-colors focus-visible:outline-2 focus-visible:outline-[var(--cyan)] ${
        active ? "bg-white/[.1] text-[var(--text)]" : "text-[var(--text-dim)] hover:text-[var(--text)]"
      }`}
    >
      {children}
    </button>
  );
}

export const explorerIcon = (appId: AppId) =>
  appId === "projects" ? <FolderIcon size={20} badge="code" /> : <FolderIcon size={20} badge="user" />;

export { glyphs };
