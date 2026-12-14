"use client";

import dynamic from "next/dynamic";
import { Component, useEffect, useState, type ReactNode } from "react";
import { THEMES, useMotionLevel, useSettings } from "@/lib/settings";
import { useOS } from "@/lib/store";
import type { SceneQuality } from "./CoreScene";

// three.js only loads in the browser, after the desktop is interactive.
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
  const theme = THEMES[useSettings((s) => s.theme)];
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

  return (
    <div aria-hidden="true" className="wallpaper fixed inset-0 -z-0 overflow-hidden" style={{ background: theme.bg[1] }}>
      {/* Static layer: always present, and the whole wallpaper when 3D is off or unsupported. */}
      <div
        className="absolute inset-0 transition-[background] duration-700"
        style={{
          background: `radial-gradient(60% 70% at 68% 42%, ${theme.core}22 0%, transparent 60%), radial-gradient(45% 55% at 78% 30%, ${theme.rim}2e 0%, transparent 62%), radial-gradient(120% 100% at 50% 0%, ${theme.bg[0]} 0%, ${theme.bg[1]} 75%)`,
        }}
      />
      {(!show3d || !ready) && <StaticCore core={theme.core} rim={theme.rim} animate={motion !== "reduced"} />}

      {show3d && (
        <div className={`absolute inset-0 transition-opacity duration-[900ms] ${ready ? "opacity-100" : "opacity-0"}`}>
          <SceneBoundary onError={() => setSupported(false)}>
            <CoreScene
              core={theme.core}
              rim={theme.rim}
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
      <div className="absolute inset-0 bg-[radial-gradient(120%_90%_at_60%_45%,transparent_40%,rgba(2,4,10,.75)_100%)]" />
      <div className="absolute inset-y-0 left-0 w-[340px] bg-gradient-to-r from-[#02040A]/55 to-transparent max-md:hidden" />
      <div className="noise absolute inset-0 opacity-[.035] mix-blend-overlay" />
    </div>
  );
}

/** CSS-only stand-in for the 3D core (no WebGL, 3D off, or still loading). */
function StaticCore({ core, rim, animate }: { core: string; rim: string; animate: boolean }) {
  return (
    <div className="static-core absolute top-[62%] left-1/2 size-[min(56vmin,520px)] -translate-x-1/2 -translate-y-1/2 md:top-[46%] md:left-[60%]">
      <div className="absolute inset-[-40%] rounded-full blur-3xl" style={{ background: `radial-gradient(circle, ${rim}40, transparent 65%)` }} />
      <div
        className={`absolute inset-[18%] rounded-full ${animate ? "animate-[core-breathe_8s_ease-in-out_infinite]" : ""}`}
        style={{
          background: `radial-gradient(circle at 38% 34%, #ffffff 0%, ${core} 18%, #10204d 55%, #050816 72%)`,
          boxShadow: `0 0 80px 10px ${core}55, inset -20px -30px 60px ${rim}66, inset 0 0 0 1px ${rim}55`,
        }}
      />
      <div className={`absolute inset-[4%] rounded-full border ${animate ? "animate-[spin_60s_linear_infinite]" : ""}`} style={{ borderColor: `${core}40`, transform: "rotateX(70deg)" }} />
      <div className={`absolute inset-[-8%] rounded-full border border-dashed ${animate ? "animate-[spin_90s_linear_infinite_reverse]" : ""}`} style={{ borderColor: `${rim}30` }} />
    </div>
  );
}
