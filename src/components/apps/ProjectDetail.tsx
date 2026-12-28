"use client";

import { Link2 } from "lucide-react";
import { projects, type Project } from "@/content/projects";
import { GitHubMark, FolderIcon } from "@/components/ui/icons";
import { Chip, CopyButton, DevHint, LinkButton, SectionTitle } from "@/components/ui/kit";
import { profile } from "@/content/profile";

const ACCENT: Record<Project["accent"], string> = {
  cyan: "#8DBBFF",
  violet: "#B59BFF",
  amber: "#FFC757",
  emerald: "#4BE3A0",
};

export function ProjectDetail({ project: p, onOpenProject }: { project: Project; onOpenProject: (slug: string) => void }) {
  const accent = ACCENT[p.accent];
  const idx = projects.findIndex((x) => x.slug === p.slug);
  const others = projects.filter((x) => x.slug !== p.slug);
  const shareUrl = profile.siteUrl ? `${profile.siteUrl.replace(/\/$/, "")}/projects/${p.slug}` : null;

  return (
    <article className="@container" aria-labelledby={`proj-${p.slug}`}>
      {/* Header */}
      <header
        className="relative overflow-hidden border-b border-white/[.06] px-5 pt-7 pb-6 @2xl:px-8 @2xl:pt-9"
        style={{
          background: `radial-gradient(120% 140% at 0% 0%, ${accent}26 0%, transparent 55%), radial-gradient(80% 120% at 100% 0%, #9B6BFF1f 0%, transparent 60%)`,
        }}
      >
        <div className="flex items-start gap-4 @2xl:gap-6">
          <div className="hidden shrink-0 @lg:block">
            <FolderIcon size={76} open badge={p.featured ? "star" : "code"} />
          </div>
          <div className="min-w-0 flex-1">
            <p className="mb-2 flex flex-wrap items-center gap-2 text-[13px]">
              <span style={{ color: accent }}>{p.kind}</span>
              {p.featured && <Chip>Featured</Chip>}
            </p>
            <h2 id={`proj-${p.slug}`} className="font-display text-[clamp(28px,6cqi,44px)] leading-[1.05] font-semibold tracking-[-0.025em] text-white">
              {p.name}
            </h2>
            <p className="mt-3 max-w-[60ch] text-[15px] leading-relaxed text-[var(--text)]">{p.tagline}</p>

            <div className="mt-5 flex flex-wrap items-center gap-2">
              {p.demo && (
                <LinkButton href={p.demo} variant="primary">
                  Open live demo
                </LinkButton>
              )}
              {p.repo && (
                <LinkButton href={p.repo} icon={<GitHubMark width={15} height={15} />}>
                  View source
                </LinkButton>
              )}
              {shareUrl && (
                <span className="inline-flex items-center gap-1 rounded-lg border border-white/10 pl-3 text-[12px] text-[var(--text-dim)]">
                  <Link2 size={13} aria-hidden="true" /> Share link
                  <CopyButton value={shareUrl} label="project link" />
                </span>
              )}
            </div>
            {!p.demo && !p.repo && <div className="mt-3 max-w-md"><DevHint>repo and/or demo URL in src/content/projects.ts</DevHint></div>}
          </div>
        </div>
      </header>

      <div className="grid gap-8 px-5 py-7 @2xl:px-8 @4xl:grid-cols-[minmax(0,1fr)_260px] @4xl:gap-10">
        <div className="flex min-w-0 flex-col gap-8">
          {p.video && (
            <Block title="Demo">
              <video
                src={p.video}
                controls
                playsInline
                preload="metadata"
                poster={p.poster ?? p.screenshots[0]?.src}
                className="block aspect-video w-full rounded-xl border border-white/10 bg-black"
              >
                <a href={p.video}>Watch the {p.name} demo</a>
              </video>
            </Block>
          )}

          <Block title="Overview">
            <p className="max-w-[68ch] text-[14px] leading-[1.7] text-[var(--text)]">{p.summary}</p>
          </Block>

          <Block title="The problem">
            {p.problem ? (
              <p className="max-w-[68ch] text-[14px] leading-[1.7] text-[var(--text)]">{p.problem}</p>
            ) : (
              <DevHint>what problem {p.name} solves, and for whom.</DevHint>
            )}
          </Block>

          <Block title="Main features">
            {p.features.length ? (
              <ul className="grid gap-2 @xl:grid-cols-2">
                {p.features.map((f) => (
                  <li key={f} className="flex gap-3 rounded-lg border border-white/[.07] bg-white/[.03] px-3.5 py-3 text-[14px] leading-snug text-[var(--text)]">
                    <span aria-hidden="true" className="mt-[7px] size-1.5 shrink-0 rounded-full" style={{ background: accent, boxShadow: `0 0 10px ${accent}` }} />
                    {f}
                  </li>
                ))}
              </ul>
            ) : (
              <DevHint>a short list of {p.name}&apos;s main features.</DevHint>
            )}
          </Block>

          <Block title="Architecture and engineering decisions">
            {p.architecture.length ? (
              <ul className="flex max-w-[68ch] flex-col gap-2.5">
                {p.architecture.map((a) => (
                  <li key={a} className="border-l-2 pl-3.5 text-[14px] leading-[1.65] text-[var(--text)]" style={{ borderColor: `${accent}66` }}>
                    {a}
                  </li>
                ))}
              </ul>
            ) : (
              <DevHint>how {p.name} is structured and why.</DevHint>
            )}
          </Block>

          <Block title="Technical challenges">
            {p.challenges.length ? (
              <ul className="flex max-w-[68ch] flex-col gap-2.5">
                {p.challenges.map((c) => (
                  <li key={c} className="text-[14px] leading-[1.65] text-[var(--text)]">
                    {c}
                  </li>
                ))}
              </ul>
            ) : (
              <DevHint>a hard problem you hit building {p.name} and how you solved it.</DevHint>
            )}
          </Block>

          <Block title="Screenshots">
            {p.screenshots.length ? (
              <ul className="grid gap-3 @xl:grid-cols-2">
                {p.screenshots.map((s) => (
                  <li key={s.src}>
                    <figure className="overflow-hidden rounded-xl border border-white/10 bg-black/30">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={s.src} alt={s.alt} loading="lazy" className="block w-full" />
                      <figcaption className="px-3 py-2 text-[12px] text-[var(--text-dim)]">{s.alt}</figcaption>
                    </figure>
                  </li>
                ))}
              </ul>
            ) : (
              <DevHint>screenshots in /public/projects/{p.slug}/ and list them in projects.ts.</DevHint>
            )}
          </Block>
        </div>

        <aside className="flex flex-col gap-6 @4xl:border-l @4xl:border-white/[.06] @4xl:pl-8">
          {p.tech.length > 0 && (
            <div>
              <p className="mb-2.5 text-[13px] text-[var(--text-dim)]">Built with</p>
              <ul className="flex flex-wrap gap-1.5">
                {p.tech.map((t) => (
                  <li key={t}>
                    <Chip tone="cyan">{t}</Chip>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div>
            <p className="mb-2.5 text-[13px] text-[var(--text-dim)]">More projects</p>
            <ul className="flex flex-col gap-1">
              {others.map((o) => (
                <li key={o.slug}>
                  <button
                    type="button"
                    onClick={() => onOpenProject(o.slug)}
                    className="flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left text-[13px] text-[var(--text)] transition-colors hover:bg-white/[.06] focus-visible:outline-2 focus-visible:outline-[var(--cyan)]"
                  >
                    <FolderIcon size={22} badge={o.featured ? "star" : "code"} />
                    <span className="min-w-0">
                      <span className="block truncate">{o.name}</span>
                      <span className="block truncate text-[12px] text-[var(--text-faint)]">{o.kind}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <p className="text-[12px] text-[var(--text-faint)]">
            Project {idx + 1} of {projects.length}
          </p>
        </aside>
      </div>
    </article>
  );
}

/** A section that hides itself in production when it has nothing but a dev hint. */
function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-3 [&:not(:has(>*:nth-child(2)))]:hidden">
      <SectionTitle>{title}</SectionTitle>
      {children}
    </section>
  );
}
