"use client";

import { motion } from "motion/react";
import { profile } from "@/content/profile";
import { useMotionLevel } from "@/lib/settings";
import { Button } from "@/components/ui/kit";
import { useLaunch } from "@/components/os/launchables";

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
    <div className="@container relative flex min-h-full flex-col overflow-hidden @md:justify-between px-7 pt-9 pb-7 @md:px-10 @md:pt-12">
      <div aria-hidden="true" className="welcome-orb pointer-events-none absolute -top-28 -right-24 size-80 rounded-full" />
      <div className="relative">
        <motion.h2
          {...line(0.05)}
          className="font-display text-[clamp(36px,10cqi,58px)] leading-[0.98] font-semibold tracking-[-0.035em] text-white"
        >
          Hey, I&apos;m {profile.firstName}.
        </motion.h2>
        <motion.p {...line(0.18)} className="mt-4 text-[clamp(15px,3.2cqi,18px)] font-medium text-[var(--cyan)]">
          {profile.headline}
        </motion.p>
        <motion.p {...line(0.3)} className="mt-3 max-w-[46ch] text-[14.5px] leading-[1.7] text-[var(--text)]">
          {profile.intro}
        </motion.p>
      </div>

      <motion.div {...line(0.42)} className="relative mt-8 flex flex-wrap gap-2">
        <Button variant="primary" onClick={() => launch("projects")}>
          Explore projects
        </Button>
        <Button onClick={() => launch("resume")}>View resume</Button>
        <Button variant="ghost" onClick={() => launch("contact")}>
          Contact me
        </Button>
      </motion.div>
      <p className="relative mt-5 hidden text-[12px] text-[var(--text-faint)] [@media(pointer:fine)]:block">
        This is PeterOS. Click any icon, or press <kbd className="rounded border border-white/15 px-1 text-[11px]">/</kbd> to search.
      </p>
    </div>
  );
}
