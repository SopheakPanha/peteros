"use client";

import { motion } from "motion/react";
import { profile } from "@/content/profile";
import { useMotionLevel } from "@/lib/settings";
import { Button } from "@/components/ui/kit";
import { useLaunch } from "@/components/os/launchables";
import { ProjectCards } from "./ProjectCards";

export function Welcome() {
  const launch = useLaunch();
  const reduced = useMotionLevel() === "reduced";

  const line = (delay: number) =>
    reduced
      ? {}
      : {
          initial: { opacity: 0, y: 12 },
          animate: { opacity: 1, y: 0 },
          transition: { delay, duration: 0.5, ease: [0.2, 0.7, 0.2, 1] as const },
        };

  return (
    <div className="@container relative min-h-full overflow-hidden px-5 pt-6 pb-5 @md:px-8 @md:pt-7">
      <div aria-hidden="true" className="welcome-orb pointer-events-none absolute -top-28 -right-24 size-80 rounded-full" />
      <div className="relative">
        {profile.lookingFor && (
          <motion.p
            {...line(0.05)}
            className="mb-3.5 inline-flex items-center gap-2 rounded-full border border-[var(--cyan)]/30 bg-[var(--cyan)]/10 px-3 py-1.5 text-[13px] leading-snug font-medium text-[var(--text)]"
          >
            <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-emerald-400" />
            {profile.lookingFor}
          </motion.p>
        )}
        <motion.h2
          {...line(0.1)}
          className="font-display text-[clamp(34px,8cqi,46px)] leading-[1] font-semibold tracking-[-0.035em] text-white"
        >
          Hey, I&apos;m {profile.firstName}.
        </motion.h2>
        <motion.p {...line(0.18)} className="mt-3 text-[clamp(16px,3.2cqi,18px)] font-medium text-[var(--cyan)]">
          {profile.headline}
        </motion.p>
        <motion.p {...line(0.24)} className="mt-1.5 text-[14.5px] leading-[1.6] text-[var(--text)]">
          {profile.intro}
        </motion.p>
      </div>

      <motion.div {...line(0.3)} className="relative mt-5 flex flex-wrap gap-2">
        <Button variant="primary" onClick={() => launch("resume")}>
          View resume
        </Button>
        <Button onClick={() => launch("projects")}>All projects</Button>
        <Button variant="ghost" onClick={() => launch("contact")}>
          Contact me
        </Button>
      </motion.div>

      <motion.div {...line(0.36)} className="relative mt-5">
        <h3 className="mb-2.5 text-[13px] font-medium text-[var(--text-dim)]">Things I&apos;ve built</h3>
        <ProjectCards onOpen={(slug) => launch(`project:${slug}`)} className="grid-cols-2" />
      </motion.div>
      <p className="relative mt-4 hidden text-[12px] text-[var(--text-faint)] [@media(pointer:fine)]:block">
        This is PeterOS. Click any icon, or press <kbd className="rounded border border-white/15 px-1 text-[11px]">/</kbd> to search.
      </p>
    </div>
  );
}
