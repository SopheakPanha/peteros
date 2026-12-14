"use client";

import { useEffect, useState } from "react";
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

export type Motion = "reduced" | "balanced" | "full";
export type Theme = "nebula" | "aurora" | "eclipse";

export type Settings = {
  motion: Motion;
  wallpaper3d: boolean;
  performance: boolean;
  theme: Theme;
  sound: boolean;
  welcomed: boolean;
};

type SettingsState = Settings & {
  set: (patch: Partial<Settings>) => void;
  reset: () => void;
};

export const DEFAULT_SETTINGS: Settings = {
  motion: "balanced",
  wallpaper3d: true,
  performance: false,
  theme: "nebula",
  sound: false, // sound effects are always opt-in
  welcomed: false,
};

export const useSettings = create<SettingsState>()(
  persist(
    (set) => ({
      ...DEFAULT_SETTINGS,
      set: (patch) => set(patch),
      reset: () => set({ ...DEFAULT_SETTINGS, welcomed: true }),
    }),
    {
      name: "peteros.settings",
      version: 1,
      storage: createJSONStorage(() => localStorage),
      // Hydrated manually after mount so server and client markup match.
      skipHydration: true,
      partialize: ({ set: _s, reset: _r, ...rest }) => rest,
    },
  ),
);

/** Wallpaper palettes. Every theme stays in the midnight / cyan / violet family. */
export const THEMES: Record<Theme, { name: string; core: string; rim: string; accent: string; bg: [string, string]; swatch: string }> = {
  nebula: {
    name: "Nebula",
    core: "#5BEBFF",
    rim: "#9B6BFF",
    accent: "#3EE6FF",
    bg: ["#0A1433", "#03050C"],
    swatch: "linear-gradient(135deg,#0A1433 10%,#3EE6FF 55%,#9B6BFF 90%)",
  },
  aurora: {
    name: "Aurora",
    core: "#6FF5E0",
    rim: "#3E7BFF",
    accent: "#4CF2D6",
    bg: ["#06203A", "#020711"],
    swatch: "linear-gradient(135deg,#06203A 10%,#4CF2D6 55%,#3E7BFF 90%)",
  },
  eclipse: {
    name: "Eclipse",
    core: "#C9A8FF",
    rim: "#FF5FD2",
    accent: "#B88CFF",
    bg: ["#160B33", "#05030C"],
    swatch: "linear-gradient(135deg,#160B33 10%,#B88CFF 55%,#FF5FD2 90%)",
  },
};

export function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return reduced;
}

/** Effective motion level after combining the user setting with the OS preference. */
export function useMotionLevel(): Motion {
  const setting = useSettings((s) => s.motion);
  const prefersReduced = usePrefersReducedMotion();
  return prefersReduced ? "reduced" : setting;
}
