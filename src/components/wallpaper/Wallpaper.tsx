"use client";

import { useEffect, useRef, useState } from "react";
import { THEMES, useMotionLevel, useSettings } from "@/lib/settings";
import { MOBILE_QUERY, useOS } from "@/lib/store";

/**
 * The desktop wallpaper: a black hole with a glowing, swirling accretion disk.
 *
 * It plays a pre-rendered, seamlessly looping video of the ray-traced shader in ./shaders.ts
 * (rendered offline, frame by frame). Playing a video costs almost nothing compared with
 * ray tracing every pixel live, so the desktop stays smooth on any laptop or phone.
 * The Blue Shift theme is the real render; the warm themes recolour it with a CSS filter.
 */
const LOOP = {
  wide: { video: "/wallpaper/loop-wide.mp4", poster: "/wallpaper/loop-wide.webp" },
  tall: { video: "/wallpaper/loop-tall.mp4", poster: "/wallpaper/loop-tall.webp" },
} as const;

export function Wallpaper() {
  const stored = useSettings((s) => s.theme);
  const themeKey = stored in THEMES ? stored : "blueshift";
  const theme = THEMES[themeKey];
  const animated = useSettings((s) => s.wallpaper3d);
  const motion = useMotionLevel();
  // null until the browser has measured the screen, so a phone never starts on the wide video.
  const [isMobile, setIsMobile] = useState<boolean | null>(null);
  useEffect(() => {
    const mq = window.matchMedia(MOBILE_QUERY);
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  // Pause while a maximized window (or any app on a phone) covers the wallpaper.
  const covered = useOS((s) => s.wins.some((w) => !w.minimized && (w.maximized || s.isMobile) && w.id !== "welcome"));

  const play = animated && motion !== "reduced";
  const loop = isMobile ? LOOP.tall : LOOP.wide;
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    if (covered || document.hidden) v.pause();
    else v.play().catch(() => {});
    const onVisibility = () => (document.hidden || covered ? v.pause() : v.play().catch(() => {}));
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, [covered, play, loop.video, isMobile]);

  return (
    <div aria-hidden="true" className="wallpaper pointer-events-none fixed inset-0 -z-0 overflow-hidden select-none" style={{ background: theme.bg[1] }}>
      <div className="absolute inset-0">
        {/* Still frame: shown instantly, and on its own when animation is off. */}
        <picture>
          {play && <source media={MOBILE_QUERY} srcSet={LOOP.tall.poster} />}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={play ? LOOP.wide.poster : `/wallpaper/${themeKey}.webp`}
            alt=""
            decoding="async"
            fetchPriority="high"
            draggable={false}
            className={`absolute inset-0 size-full object-cover object-[68%_50%] ${play ? "max-md:object-center" : ""}`}
            style={{ filter: play ? theme.filter : "none" }}
          />
        </picture>
        {play && isMobile !== null && (
          <video
            key={loop.video}
            ref={video}
            src={loop.video}
            poster={loop.poster}
            autoPlay
            muted
            loop
            playsInline
            disablePictureInPicture
            disableRemotePlayback
            preload="auto"
            tabIndex={-1}
            onPlaying={() => setPlaying(true)}
            style={{ filter: theme.filter }}
            className={`absolute inset-0 size-full object-cover transition-opacity duration-700 ${playing ? "opacity-100" : "opacity-0"} ${
              isMobile ? "object-center" : "object-[68%_50%]"
            }`}
          />
        )}
      </div>

      {/* Readability: soft vignette and a darker band behind the icon column. */}
      <div className="absolute inset-0 bg-[radial-gradient(120%_90%_at_60%_45%,transparent_45%,rgba(3,2,1,.7)_100%)]" />
      <div className="absolute inset-y-0 left-0 w-[340px] bg-gradient-to-r from-black/55 to-transparent max-md:hidden" />
    </div>
  );
}
