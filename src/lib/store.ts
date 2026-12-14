"use client";

import { createContext, createElement, useContext, useState, type ReactNode } from "react";
import { createStore, useStore, type StoreApi } from "zustand";
import { APPS, type AppId, type AppProps } from "./apps";

export type Geom = { x: number; y: number; w: number; h: number };
export type Snap = "left" | "right" | null;

export type Win = {
  id: AppId;
  props: AppProps;
  /** null until measured on the client — rendered centered via CSS until then. */
  geom: Geom | null;
  minimized: boolean;
  maximized: boolean;
  snap: Snap;
};

export type Toast = { id: number; text: string };

/** Height reserved at the bottom of the screen for the floating taskbar. */
export const TASKBAR_SPACE = 68;
export const MOBILE_QUERY = "(max-width: 767px)";

type OSState = {
  wins: Win[];
  /** Stacking order, bottom → top. */
  z: AppId[];
  focused: AppId | null;
  startOpen: boolean;
  startFocusSearch: boolean;
  isMobile: boolean;
  toasts: Toast[];

  open: (id: AppId, props?: AppProps) => void;
  close: (id: AppId) => void;
  focus: (id: AppId) => void;
  minimize: (id: AppId) => void;
  toggleMaximize: (id: AppId) => void;
  setGeom: (id: AppId, geom: Geom, opts?: { snap?: Snap; maximized?: boolean }) => void;
  setProps: (id: AppId, props: AppProps) => void;
  /** Taskbar click: open, focus, or minimize depending on state. */
  taskbarActivate: (id: AppId) => void;
  setStart: (open: boolean, focusSearch?: boolean) => void;
  setMobile: (m: boolean) => void;
  toast: (text: string) => void;
  dismissToast: (id: number) => void;
};

/* ---------- geometry memory (current session only) ---------- */
const GEOM_KEY = "peteros.geometry";
function readGeomMemory(): Partial<Record<AppId, Geom>> {
  try {
    return JSON.parse(sessionStorage.getItem(GEOM_KEY) || "{}");
  } catch {
    return {};
  }
}
function rememberGeom(id: AppId, g: Geom) {
  try {
    const m = readGeomMemory();
    m[id] = g;
    sessionStorage.setItem(GEOM_KEY, JSON.stringify(m));
  } catch {
    /* storage unavailable — positions just won't persist */
  }
}

export function workArea() {
  if (typeof window === "undefined") return { w: 1440, h: 900 - TASKBAR_SPACE };
  return { w: window.innerWidth, h: window.innerHeight - TASKBAR_SPACE };
}

export function clampGeom(g: Geom, id: AppId): Geom {
  const area = workArea();
  const min = APPS[id].minSize;
  const w = Math.max(Math.min(g.w, area.w - 16), Math.min(min.w, area.w - 16));
  const h = Math.max(Math.min(g.h, area.h - 16), Math.min(min.h, area.h - 16));
  // Keep at least the title bar reachable.
  const x = Math.min(Math.max(g.x, -w + 120), area.w - 120);
  const y = Math.min(Math.max(g.y, 0), area.h - 44);
  return { x: Math.round(x), y: Math.round(y), w: Math.round(w), h: Math.round(h) };
}

/** Initial geometry for a newly opened window: remembered, else centered with a cascade. */
export function initialGeom(id: AppId, cascade: number): Geom {
  const remembered = typeof window !== "undefined" ? readGeomMemory()[id] : undefined;
  if (remembered) return clampGeom(remembered, id);
  const area = workArea();
  const { w, h } = APPS[id].size;
  const ww = Math.min(w, area.w - 32);
  const hh = Math.min(h, area.h - 32);
  const off = (cascade % 6) * 28;
  // The welcome card sits left of center so the energy core stays in view.
  if (id === "welcome" && area.w >= 1100) {
    return clampGeom({ x: Math.max(130, area.w * 0.13), y: Math.max(16, (area.h - hh) / 2 - 10), w: ww, h: hh }, id);
  }
  return clampGeom(
    { x: (area.w - ww) / 2 + off - 70, y: Math.max(16, (area.h - hh) / 2 + off - 50), w: ww, h: hh },
    id,
  );
}

const raise = (z: AppId[], id: AppId) => [...z.filter((x) => x !== id), id];

const topVisible = (wins: Win[], z: AppId[]): AppId | null => {
  for (let i = z.length - 1; i >= 0; i--) {
    const w = wins.find((x) => x.id === z[i]);
    if (w && !w.minimized) return w.id;
  }
  return null;
};

type Seed = { id: AppId; props?: AppProps } | null;

export const createOSStore = (seed: Seed) =>
  createStore<OSState>((set, get) => ({
  wins: seed ? [{ id: seed.id, props: seed.props ?? {}, geom: null, minimized: false, maximized: false, snap: null }] : [],
  z: seed ? [seed.id] : [],
  focused: seed ? seed.id : null,
  startOpen: false,
  startFocusSearch: false,
  isMobile: false,
  toasts: [],

  open: (id, props) => {
    const { wins, z } = get();
    const existing = wins.find((w) => w.id === id);
    if (existing) {
      set({
        wins: wins.map((w) =>
          w.id === id ? { ...w, minimized: false, props: props ? { ...w.props, ...props } : w.props } : w,
        ),
        z: raise(z, id),
        focused: id,
        startOpen: false,
      });
      return;
    }
    const win: Win = {
      id,
      props: props ?? {},
      geom: typeof window === "undefined" ? null : initialGeom(id, wins.length),
      minimized: false,
      maximized: false,
      snap: null,
    };
    set({ wins: [...wins, win], z: raise(z, id), focused: id, startOpen: false });
  },

  close: (id) => {
    const { wins, z } = get();
    const w = wins.find((x) => x.id === id);
    if (w?.geom && !w.maximized && !w.snap) rememberGeom(id, w.geom);
    const nextWins = wins.filter((x) => x.id !== id);
    const nextZ = z.filter((x) => x !== id);
    set({ wins: nextWins, z: nextZ, focused: topVisible(nextWins, nextZ) });
  },

  focus: (id) => {
    const { z, focused } = get();
    if (focused === id && z[z.length - 1] === id) return;
    set({ z: raise(z, id), focused: id });
  },

  minimize: (id) => {
    const { wins, z } = get();
    const nextWins = wins.map((w) => (w.id === id ? { ...w, minimized: true } : w));
    set({ wins: nextWins, focused: topVisible(nextWins, z.filter((x) => x !== id)) });
  },

  toggleMaximize: (id) =>
    set((s) => ({
      wins: s.wins.map((w) => (w.id === id ? { ...w, maximized: !w.maximized && !w.snap, snap: null } : w)),
      z: raise(s.z, id),
      focused: id,
    })),

  setGeom: (id, geom, opts) =>
    set((s) => ({
      wins: s.wins.map((w) =>
        w.id === id
          ? {
              ...w,
              geom,
              snap: opts?.snap !== undefined ? opts.snap : w.snap,
              maximized: opts?.maximized !== undefined ? opts.maximized : w.maximized,
            }
          : w,
      ),
    })),

  setProps: (id, props) =>
    set((s) => ({ wins: s.wins.map((w) => (w.id === id ? { ...w, props: { ...w.props, ...props } } : w)) })),

  taskbarActivate: (id) => {
    const { wins, focused } = get();
    const w = wins.find((x) => x.id === id);
    if (!w) return get().open(id);
    if (w.minimized) return get().open(id);
    if (focused === id) return get().minimize(id);
    get().focus(id);
  },

  setStart: (open, focusSearch = false) => set({ startOpen: open, startFocusSearch: open && focusSearch }),
  setMobile: (m) => set({ isMobile: m }),

  toast: (text) => {
    const id = Date.now() + Math.random();
    set((s) => ({ toasts: [...s.toasts.slice(-2), { id, text }] }));
    setTimeout(() => get().dismissToast(id), 4200);
  },
  dismissToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}));

const OSContext = createContext<StoreApi<OSState> | null>(null);

/** One store per page render, so server renders never share window state. */
export function OSProvider({ seed, children }: { seed: Seed; children: ReactNode }) {
  const [store] = useState(() => createOSStore(seed));
  return createElement(OSContext.Provider, { value: store }, children);
}

export function useOSStore() {
  const s = useContext(OSContext);
  if (!s) throw new Error("useOS must be used inside <OSProvider>");
  return s;
}

export function useOS<T>(selector: (s: OSState) => T): T {
  return useStore(useOSStore(), selector);
}
