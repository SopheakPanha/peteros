"use client";

import { FileText, Mail } from "lucide-react";
import type { ReactNode } from "react";
import { profile } from "@/content/profile";
import { AppTile, GitHubMark, LinkedInMark } from "@/components/ui/icons";
import { CopyButton, DevHint, isDev } from "@/components/ui/kit";
import { useLaunch } from "@/components/os/launchables";

type Row = { key: string; label: string; value: string | null; href: (v: string) => string; icon: ReactNode; display: (v: string) => string };

const stripUrl = (v: string) => v.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");

export function Contact() {
  const launch = useLaunch();
  const { links } = profile;
  const rows: Row[] = [
    {
      key: "email",
      label: "Email",
      value: links.email,
      href: (v) => `mailto:${v}`,
      display: (v) => v,
      icon: <AppTile tone="teal" size={40} icon={Mail} />,
    },
    {
      key: "github",
      label: "GitHub",
      value: links.github,
      href: (v) => v,
      display: stripUrl,
      icon: <AppTile tone="ink" size={40} glyph={<GitHubMark width={20} height={20} />} />,
    },
    {
      key: "linkedin",
      label: "LinkedIn",
      value: links.linkedin,
      href: (v) => v,
      display: stripUrl,
      icon: <AppTile tone="linkedin" size={40} glyph={<LinkedInMark width={18} height={18} />} />,
    },
  ];
  const configured = rows.filter((r) => r.value);
  const missing = rows.filter((r) => !r.value);

  return (
    <div className="@container px-5 py-7 @2xl:px-8">
      <h2 className="font-display text-[clamp(24px,5cqi,32px)] leading-tight font-semibold tracking-[-0.02em] text-white">
        {profile.contact.heading}
      </h2>
      <p className="mt-2 max-w-[52ch] text-[14px] leading-relaxed text-[var(--text-dim)]">
        {profile.contact.blurb}
      </p>

      <ul className="mt-6 flex flex-col gap-2">
        {configured.map((r) => (
          <li key={r.key} className="flex items-center gap-3 rounded-xl border border-white/[.08] bg-white/[.03] p-3 pr-2 transition-colors hover:border-white/15">
            {r.icon}
            <a
              href={r.href(r.value!)}
              target={r.key === "email" ? undefined : "_blank"}
              rel={r.key === "email" ? undefined : "noopener noreferrer"}
              className="min-w-0 flex-1 rounded focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--cyan)]"
            >
              <span className="block text-[12px] text-[var(--text-dim)]">{r.label}</span>
              <span className="block truncate text-[14px] text-white hover:text-[var(--cyan)]">{r.display(r.value!)}</span>
            </a>
            <CopyButton value={r.value!} label={r.label} />
          </li>
        ))}

        <li className="flex items-center gap-3 rounded-xl border border-white/[.08] bg-white/[.03] p-3">
          <AppTile tone="rose" size={40} icon={FileText} />
          <button
            type="button"
            onClick={() => launch("resume")}
            className="min-w-0 flex-1 rounded text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--cyan)]"
          >
            <span className="block text-[12px] text-[var(--text-dim)]">Resume</span>
            <span className="block text-[14px] text-white hover:text-[var(--cyan)]">Open the resume viewer</span>
          </button>
        </li>
      </ul>

      {missing.length > 0 &&
        (isDev ? (
          <div className="mt-4 flex flex-col gap-2">
            {missing.map((m) => (
              <DevHint key={m.key}>
                your {m.label} ({`links.${m.key}`}) in src/content/profile.ts — it appears here with a copy button.
              </DevHint>
            ))}
          </div>
        ) : (
          configured.length === 0 && (
            <p className="mt-4 text-[13px] text-[var(--text-dim)]">More ways to reach me are on the way.</p>
          )
        ))}
    </div>
  );
}
