"use client";

import dynamic from "next/dynamic";
import { Component, useEffect, useMemo, useState, type ReactNode } from "react";
import { THEMES, useMotionLevel, useSettings } from "@/lib/settings";
import { useOS } from "@/lib/store";
import type { SceneQuality } from "./CoreScene";

// The ray-traced black hole (three.js) only loads in the browser, after the desktop is interactive.
const CoreScene = dynamic(() => import("./CoreScene"), { ssr: false });

function webglAvailable() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

class SceneBoundary extends Component<{ onError: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onError();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export function Wallpaper() {
  const stored = useSettings((s) => s.theme);
  const themeKey = stored in THEMES ? stored : "horizon";
  const theme = THEMES[themeKey];
  const enabled = useSettings((s) => s.wallpaper3d);
  const performance = useSettings((s) => s.performance);
  const motion = useMotionLevel();
  const isMobile = useOS((s) => s.isMobile);
  // Pause rendering while a maximized window (or any app on mobile) covers the wallpaper.
  const covered = useOS((s) =>
    s.wins.some((w) => !w.minimized && (w.maximized || s.isMobile) && w.id !== "welcome"),
  );

  const [supported, setSupported] = useState<boolean | null>(null);
  const [ready, setReady] = useState(false);
  const [mount, setMount] = useState(false);

  useEffect(() => {
    setSupported(webglAvailable());
    // Defer the 3D bundle until the browser is idle so the desktop paints first.
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (w.requestIdleCallback && w.cancelIdleCallback) {
      const id = w.requestIdleCallback(() => setMount(true), { timeout: 1200 });
      return () => w.cancelIdleCallback!(id);
    }
    const id = window.setTimeout(() => setMount(true), 300);
    return () => clearTimeout(id);
  }, []);

  const quality: SceneQuality = performance ? "low" : isMobile ? "medium" : "high";
  const speed = motion === "reduced" ? 0 : motion === "balanced" ? 0.6 : 1;
  const show3d = enabled && supported && mount;

  const palette = useMemo(() => ({ hot: theme.hot, warm: theme.warm, dust: theme.dust }), [theme]);

  return (
    <div aria-hidden="true" className="wallpaper fixed inset-0 -z-0 overflow-hidden" style={{ background: theme.bg[1] }}>
      {/* Still image of the same scene: shown while the 3D view loads, and when 3D is off or unsupported. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`/wallpaper/${themeKey}.webp`}
        alt=""
        decoding="async"
        fetchPriority="high"
        className="absolute inset-0 size-full object-cover object-[68%_50%] max-md:object-[67%_42%]"
      />

      {show3d && (
        <div className={`absolute inset-0 transition-opacity duration-[1200ms] ${ready ? "opacity-100" : "opacity-0"}`}>
          <SceneBoundary onError={() => setSupported(false)}>
            <CoreScene
              palette={palette}
              speed={speed}
              quality={quality}
              compact={isMobile}
              paused={covered}
              onReady={() => setReady(true)}
            />
          </SceneBoundary>
        </div>
      )}

      {/* Readability: soft vignette and a darker band behind the icon column. */}
      <div className="absolute inset-0 bg-[radial-gradient(120%_90%_at_60%_45%,transparent_45%,rgba(3,2,1,.7)_100%)]" />
      <div className="absolute inset-y-0 left-0 w-[340px] bg-gradient-to-r from-[#040302]/60 to-transparent max-md:hidden" />
      <div className="noise absolute inset-0 opacity-[.03] mix-blend-overlay" />
    </div>
  );
}
