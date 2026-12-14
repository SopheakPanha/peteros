"use client";

import {
  Cpu,
  FileText,
  Mail,
  Monitor,
  Settings,
  Sparkles,
  TerminalSquare,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import { useId, type SVGProps } from "react";

/* Brand marks (lucide no longer ships brand icons). */
export function GitHubMark(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M12 .5C5.73.5.75 5.48.75 11.76c0 4.97 3.22 9.18 7.69 10.67.56.1.77-.24.77-.54v-1.9c-3.13.68-3.79-1.51-3.79-1.51-.51-1.3-1.25-1.65-1.25-1.65-1.02-.7.08-.69.08-.69 1.13.08 1.72 1.16 1.72 1.16 1 1.72 2.63 1.22 3.27.93.1-.73.39-1.22.71-1.5-2.5-.28-5.13-1.25-5.13-5.57 0-1.23.44-2.24 1.16-3.03-.12-.29-.5-1.43.11-2.98 0 0 .95-.3 3.1 1.16a10.7 10.7 0 0 1 5.64 0c2.15-1.46 3.1-1.16 3.1-1.16.61 1.55.23 2.69.11 2.98.72.79 1.16 1.8 1.16 3.03 0 4.33-2.64 5.28-5.15 5.56.4.35.76 1.03.76 2.08v3.08c0 .3.2.65.78.54a11.26 11.26 0 0 0 7.68-10.67C23.25 5.48 18.27.5 12 .5Z" />
    </svg>
  );
}

export function LinkedInMark(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z" />
    </svg>
  );
}

export function PeterOSLogo(props: SVGProps<SVGSVGElement>) {
  // Four panes, Windows-style, with the top-right pane lit like the core.
  const id = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
      <defs>
        <linearGradient id={`${id}a`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" style={{ stopColor: "#FFFFFF" }} />
          <stop offset="1" style={{ stopColor: "var(--cyan)" }} />
        </linearGradient>
        <linearGradient id={`${id}b`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" style={{ stopColor: "var(--cyan)" }} />
          <stop offset="1" style={{ stopColor: "var(--violet)" }} />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="9.2" height="9.2" rx="2.2" fill={`url(#${id}a)`} />
      <rect x="12.8" y="2" width="9.2" height="9.2" rx="4.6" fill={`url(#${id}b)`} />
      <rect x="2" y="12.8" width="9.2" height="9.2" rx="2.2" fill={`url(#${id}a)`} opacity=".75" />
      <rect x="12.8" y="12.8" width="9.2" height="9.2" rx="2.2" fill={`url(#${id}a)`} opacity=".5" />
    </svg>
  );
}

/** A Windows 11-style folder, optionally with a small badge glyph. */
export function FolderIcon({
  size = 48,
  badge,
  open = false,
}: {
  size?: number;
  badge?: "code" | "doc" | "user" | "star";
  open?: boolean;
}) {
  const id = useId().replace(/:/g, "");
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}k`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#E9A93B" />
          <stop offset="1" stopColor="#C9821E" />
        </linearGradient>
        <linearGradient id={`${id}f`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFD877" />
          <stop offset="1" stopColor="#F5B63F" />
        </linearGradient>
      </defs>
      <path d="M4 12.5A3.5 3.5 0 0 1 7.5 9h10.3c1 0 1.9.4 2.6 1.1l2.3 2.4H40.5A3.5 3.5 0 0 1 44 16v20.5a3.5 3.5 0 0 1-3.5 3.5h-33A3.5 3.5 0 0 1 4 36.5v-24Z" fill={`url(#${id}k)`} />
      <rect x="8" y="14" width="32" height="14" rx="1.5" fill="#FFF7E3" opacity=".9" />
      <path
        d={open ? "M6.6 20h37.6a2 2 0 0 1 1.95 2.45l-3.2 14.6A3.5 3.5 0 0 1 39.5 40h-32A3.5 3.5 0 0 1 4 36.5V22.6A2.6 2.6 0 0 1 6.6 20Z" : "M4 19.5A3.5 3.5 0 0 1 7.5 16h33a3.5 3.5 0 0 1 3.5 3.5v17a3.5 3.5 0 0 1-3.5 3.5h-33A3.5 3.5 0 0 1 4 36.5v-17Z"}
        fill={`url(#${id}f)`}
      />
      {badge && (
        <g transform="translate(29 25)">
          <rect width="15" height="15" rx="4" fill="#0E0F14" />
          {badge === "code" && <path d="M5.6 4.6 3 7.5l2.6 2.9M9.4 4.6 12 7.5l-2.6 2.9" style={{ stroke: "var(--cyan)" }} strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />}
          {badge === "doc" && <path d="M4.5 4h4l2 2v5h-6V4Zm1.5 3.5h3M6 9.5h3" style={{ stroke: "var(--cyan)" }} strokeWidth="1.3" fill="none" strokeLinejoin="round" />}
          {badge === "user" && <g style={{ stroke: "var(--cyan)" }} strokeWidth="1.4" fill="none"><circle cx="7.5" cy="5.8" r="2" /><path d="M3.8 11.5c.6-2 2-3 3.7-3s3.1 1 3.7 3" strokeLinecap="round" /></g>}
          {badge === "star" && <path d="m7.5 3.4 1.2 2.6 2.8.3-2.1 1.9.6 2.8-2.5-1.4L5 11l.6-2.8-2.1-1.9 2.8-.3 1.2-2.6Z" fill="#FFD877" />}
        </g>
      )}
    </svg>
  );
}

export type Tone = "cyan" | "violet" | "blue" | "rose" | "teal" | "slate" | "ink" | "linkedin" | "amber" | "emerald";

const toneClass: Record<Tone, string> = {
  cyan: "from-[var(--cyan)] to-[var(--violet)] text-white",
  violet: "from-[var(--violet)] to-[color-mix(in_srgb,var(--violet)_40%,black)] text-white",
  blue: "from-[#7FB2FF] to-[#3561E0] text-white",
  rose: "from-[#FF8BA0] to-[#D63A62] text-white",
  teal: "from-[#6FF0D2] to-[#159C9C] text-white",
  slate: "from-[#B9BEC9] to-[#5A5F6D] text-white",
  ink: "from-[#272A32] to-[#0C0D11] text-[#EEF0F4] ring-1 ring-white/15",
  linkedin: "from-[#3A9AE8] to-[#0A66C2] text-white",
  amber: "from-[#FFD877] to-[#E19B2D] text-[#3A2400]",
  emerald: "from-[#7CF0B5] to-[#1E9E6B] text-white",
};

/** Glossy rounded app tile with a glyph — the "Windows app icon" look. */
export function AppTile({
  icon: Icon,
  glyph,
  tone,
  size = 44,
}: {
  icon?: LucideIcon;
  glyph?: React.ReactNode;
  tone: Tone;
  size?: number;
}) {
  const r = Math.round(size * 0.26);
  return (
    <span
      className={`relative inline-grid place-items-center bg-gradient-to-br ${toneClass[tone]} shadow-[0_6px_16px_-6px_rgba(0,0,0,.6),inset_0_1px_0_rgba(255,255,255,.35)]`}
      style={{ width: size, height: size, borderRadius: r }}
      aria-hidden="true"
    >
      <span
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/25 to-transparent"
        style={{ borderRadius: r, height: "55%" }}
      />
      {Icon ? <Icon size={Math.round(size * 0.5)} strokeWidth={1.9} /> : glyph}
    </span>
  );
}

export const glyphs = {
  thispc: Monitor,
  about: UserRound,
  skills: Cpu,
  resume: FileText,
  contact: Mail,
  terminal: TerminalSquare,
  settings: Settings,
  welcome: Sparkles,
};
