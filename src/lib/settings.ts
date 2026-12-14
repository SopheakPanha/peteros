"use client";

import { useEffect, useState } from "react";
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

export type Motion = "reduced" | "balanced" | "full";
export type Theme = "blueshift" | "horizon" | "ember";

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
  theme: "blueshift",
  sound: true, // short UI sounds; visitors can turn them off in Settings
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
      version: 4,
      // Move saved settings from older versions to the current defaults once.
      migrate: (persisted, version) => {
        const state = (persisted ?? {}) as Partial<Settings>;
        if (version < 3 || !state.theme || !(state.theme in THEMES)) state.theme = DEFAULT_SETTINGS.theme;
        if (version < 4) state.sound = DEFAULT_SETTINGS.sound;
        return state as Settings & SettingsState;
      },
      storage: createJSONStorage(() => localStorage),
      // Hydrated manually after mount so server and client markup match.
      skipHydration: true,
      partialize: ({ set: _s, reset: _r, ...rest }) => rest,
    },
  ),
);

/**
 * Wallpaper and interface palettes. hot / warm / dust colour the black hole's disk
 * (inner, middle, outer); accent and accent2 tint buttons, focus rings and highlights.
 */
export const THEMES: Record<
  Theme,
  {
    name: string;
    hot: string;
    warm: string;
    dust: string;
    accent: string;
    accent2: string;
    bg: [string, string];
    swatch: string;
    /** CSS filter that recolours the (blue) wallpaper loop to this theme. */
    filter: string;
  }
> = {
  blueshift: {
    name: "Blue Shift",
    hot: "#F4F8FF",
    warm: "#9DBBFF",
    dust: "#22305A",
    accent: "#A9C6FF",
    accent2: "#6F8DFF",
    bg: ["#0B1020", "#030408"],
    swatch: "radial-gradient(circle at 60% 50%,#000 0 18%,#F2F6FF 21%,#8FAEFF 32%,#1E2A52 52%,#030408 72%)",
    filter: "none",
  },
  horizon: {
    name: "Event Horizon",
    hot: "#FFF8EE",
    warm: "#F7B97A",
    dust: "#774020",
    accent: "#F2BC7C",
    accent2: "#D9773F",
    bg: ["#1A120C", "#050403"],
    swatch: "radial-gradient(circle at 60% 50%,#000 0 18%,#FFF3DF 21%,#E9A462 32%,#5A2E15 52%,#050403 72%)",
    filter: "sepia(1) saturate(1.9) hue-rotate(-28deg) brightness(1.02)",
  },
  ember: {
    name: "Red Giant",
    hot: "#FFE9CF",
    warm: "#FF8A3D",
    dust: "#5C1A0A",
    accent: "#FF9A5C",
    accent2: "#E0502E",
    bg: ["#1C0C07", "#060302"],
    swatch: "radial-gradient(circle at 60% 50%,#000 0 18%,#FFE2C0 21%,#FF7A2E 32%,#4A140A 52%,#060302 72%)",
    filter: "sepia(1) saturate(3.5) hue-rotate(-32deg) brightness(1.1)",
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
