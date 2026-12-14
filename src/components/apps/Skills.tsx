"use client";

import { Code2, Database, Gamepad2, LayoutTemplate, Sparkles, Wrench, type LucideIcon } from "lucide-react";
import { useState } from "react";
import { skillGroups, type SkillGroup } from "@/content/skills";
import { DevHint } from "@/components/ui/kit";

const ICONS: Record<SkillGroup["icon"], LucideIcon> = {
  code: Code2,
  layout: LayoutTemplate,
  database: Database,
  wrench: Wrench,
  gamepad: Gamepad2,
  sparkles: Sparkles,
};

export function Skills() {
  const [filter, setFilter] = useState<string>("all");
  const groups = filter === "all" ? skillGroups : skillGroups.filter((g) => g.id === filter);

  return (
    <div className="@container px-5 py-6 @2xl:px-8 @2xl:py-8">
      <h2 className="font-display text-[26px] font-semibold tracking-[-0.02em] text-white">Skills</h2>
      <p className="mt-1.5 max-w-[60ch] text-[14px] leading-relaxed text-[var(--text-dim)]">
        The technologies behind my projects, with where I&apos;ve used each one, plus what I&apos;m studying now.
      </p>

      <div role="tablist" aria-label="Skill categories" className="-mx-1 mt-5 flex gap-1.5 overflow-x-auto px-1 pb-1 [scrollbar-width:none] @lg:flex-wrap">
        {[{ id: "all", title: "All" }, ...skillGroups].map((g) => (
          <button
            key={g.id}
            type="button"
            role="tab"
            aria-selected={filter === g.id}
            onClick={() => setFilter(g.id)}
            className={`h-8 shrink-0 rounded-full border px-3.5 text-[13px] transition-colors focus-visible:outline-2 focus-visible:outline-[var(--cyan)] ${
              filter === g.id
                ? "border-[var(--cyan)]/50 bg-[var(--cyan)]/12 text-white"
                : "border-white/10 text-[var(--text-dim)] hover:bg-white/[.05] hover:text-[var(--text)]"
            }`}
          >
            {g.title}
          </button>
        ))}
      </div>

      <ul className="mt-6 grid gap-3 @xl:grid-cols-2 @4xl:grid-cols-3">
        {groups.map((g) => {
          const Icon = ICONS[g.icon];
          const learning = g.id === "learning";
          return (
            <li
              key={g.id}
              className="skill-card group relative overflow-hidden rounded-2xl border border-white/[.08] bg-gradient-to-b from-white/[.05] to-white/[.015] p-5 transition-[border-color,transform] duration-200 hover:-translate-y-0.5 hover:border-[var(--cyan)]/30"
            >
              <div aria-hidden="true" className="absolute -top-16 -right-10 size-40 rounded-full bg-[radial-gradient(circle,color-mix(in_srgb,var(--cyan)_16%,transparent),transparent_70%)] opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
              <div className="relative flex items-center gap-3">
                <span
                  className={`grid size-10 place-items-center rounded-xl ${
                    learning ? "bg-[var(--violet)]/18 text-[var(--text)]" : "bg-[var(--cyan)]/12 text-[var(--cyan)]"
                  }`}
                >
                  <Icon size={19} strokeWidth={1.9} aria-hidden="true" />
                </span>
                <div>
                  <h3 className="text-[14px] font-semibold text-white">{g.title}</h3>
                  <p className="text-[12px] text-[var(--text-dim)]">{g.blurb}</p>
                </div>
              </div>
              <ul className="relative mt-4 flex flex-wrap gap-1.5">
                {g.skills.map((s) => (
                  <li key={s.name}>
                    <span
                      title={s.note ? `Used in ${s.note}` : undefined}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#0B0806]/50 px-2.5 py-1 text-[13px] text-[var(--text)]"
                    >
                      {s.name}
                      {s.note && <span className="text-[11px] text-[var(--text-faint)]">{s.note}</span>}
                    </span>
                  </li>
                ))}
              </ul>
            </li>
          );
        })}
      </ul>

      <div className="mt-5 max-w-lg">
        <DevHint>more tools you use (Git, VS Code, etc.) in src/content/skills.ts.</DevHint>
      </div>
    </div>
  );
}
