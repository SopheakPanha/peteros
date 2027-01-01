"use client";

import { projects } from "@/content/projects";

/** Picture cards for the featured projects: the quickest way to see the work. */
export function ProjectCards({ onOpen, className = "" }: { onOpen: (slug: string) => void; className?: string }) {
  return (
    <ul className={`grid gap-3 ${className}`}>
      {projects
        .filter((p) => p.featured)
        .map((p) => (
          <li key={p.slug}>
            <button
              type="button"
              onClick={() => onOpen(p.slug)}
              className="group block w-full overflow-hidden rounded-xl border border-white/[.1] bg-white/[.04] text-left transition-[border-color,background-color,transform] duration-200 hover:-translate-y-0.5 hover:border-[var(--cyan)]/45 hover:bg-white/[.07] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--cyan)]"
            >
              {p.card && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={p.card} alt="" width={640} height={278} draggable={false} className="aspect-[2.3/1] w-full object-cover" />
              )}
              <span className="block px-3 pt-2 pb-2.5">
                <span className="block text-[14px] leading-tight font-semibold text-white">{p.name}</span>
                <span className="mt-0.5 block text-[12.5px] leading-snug text-[var(--text-dim)]">{p.short ?? p.tagline}</span>
              </span>
            </button>
          </li>
        ))}
    </ul>
  );
}
