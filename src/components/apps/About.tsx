"use client";

import { GraduationCap } from "lucide-react";
import { profile } from "@/content/profile";
import { Button, Chip, DevHint, SectionTitle } from "@/components/ui/kit";
import { useLaunch } from "@/components/os/launchables";

export function About() {
  const launch = useLaunch();
  const { about } = profile;
  const edu = about.education;

  return (
    <div className="@container">
      <header className="relative overflow-hidden border-b border-white/[.06] px-6 pt-8 pb-7 @2xl:px-9">
        <div aria-hidden="true" className="absolute -top-24 -right-16 size-72 rounded-full bg-[radial-gradient(circle,color-mix(in_srgb,var(--cyan)_22%,transparent),transparent_65%)]" />
        <div className="relative flex flex-col gap-5 @lg:flex-row @lg:items-center">
          <div
            aria-hidden="true"
            className="grid size-20 shrink-0 place-items-center rounded-[22px] bg-gradient-to-br from-[var(--cyan)] to-[var(--violet)] font-display text-[28px] font-semibold text-[#090605] shadow-[0_10px_40px_-12px_color-mix(in_srgb,var(--cyan)_70%,transparent)]"
          >
            PU
          </div>
          <div className="min-w-0">
            <h2 className="font-display text-[clamp(26px,5cqi,36px)] leading-tight font-semibold tracking-[-0.02em] text-white">
              {profile.name}
            </h2>
            <p className="mt-1 text-[15px] text-[var(--text)]">
              {profile.role} and {profile.aspiration}
            </p>
          </div>
        </div>
      </header>

      <div className="grid gap-9 px-6 py-8 @2xl:px-9 @3xl:grid-cols-[minmax(0,1fr)_240px]">
        <div className="flex min-w-0 flex-col gap-9">
          <section className="flex flex-col gap-3">
            <SectionTitle>Hello</SectionTitle>
            {about.paragraphs.map((t) => (
              <p key={t.slice(0, 20)} className="max-w-[66ch] text-[14.5px] leading-[1.75] text-[var(--text)]">
                {t}
              </p>
            ))}
          </section>

          <section className="flex flex-col gap-3">
            <SectionTitle>What I care about in software</SectionTitle>
            <ul className="grid gap-2.5 @xl:grid-cols-2">
              {about.interests.map((i) => (
                <li key={i.title} className="rounded-xl border border-white/[.07] bg-white/[.03] p-4">
                  <p className="text-[14px] font-medium text-white">{i.title}</p>
                  <p className="mt-1 text-[13px] leading-relaxed text-[var(--text-dim)]">{i.body}</p>
                </li>
              ))}
            </ul>
          </section>

          <section className="flex flex-col gap-3">
            <SectionTitle>Where I&apos;m headed</SectionTitle>
            <p className="max-w-[66ch] text-[14.5px] leading-[1.75] text-[var(--text)]">{about.goals}</p>
          </section>

          <div className="flex flex-wrap gap-2">
            <Button variant="primary" onClick={() => launch("projects")}>
              Explore projects
            </Button>
            <Button onClick={() => launch("resume")}>View resume</Button>
            <Button variant="ghost" onClick={() => launch("contact")}>
              Get in touch
            </Button>
          </div>
        </div>

        <aside className="flex flex-col gap-7 @3xl:border-l @3xl:border-white/[.06] @3xl:pl-7">
          <div>
            <p className="mb-2.5 flex items-center gap-2 text-[13px] text-[var(--text-dim)]">
              <GraduationCap size={15} aria-hidden="true" /> Education
            </p>
            <p className="text-[14px] font-medium text-white">{edu.degree}</p>
            {edu.school && <p className="text-[13px] text-[var(--text)]">{edu.school}</p>}
            {edu.graduation && <p className="text-[13px] text-[var(--text-dim)]">{edu.graduation}</p>}
            {(!edu.school || !edu.graduation) && (
              <div className="mt-2">
                <DevHint>school and expected graduation in profile.ts.</DevHint>
              </div>
            )}
            {edu.coursework.length > 0 && (
              <ul className="mt-3 flex flex-wrap gap-1.5">
                {edu.coursework.map((c) => (
                  <li key={c}>
                    <Chip>{c}</Chip>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div>
            <p className="mb-2.5 text-[13px] text-[var(--text-dim)]">Currently studying</p>
            <ul className="flex flex-col gap-1.5">
              {about.currentlyStudying.map((s) => (
                <li key={s} className="flex items-center gap-2 text-[13px] text-[var(--text)]">
                  <span aria-hidden="true" className="size-1.5 rounded-full bg-[var(--violet)] shadow-[0_0_8px_var(--violet)]" />
                  {s}
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
