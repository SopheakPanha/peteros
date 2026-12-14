"use client";

import { Gauge, Image as ImageIcon, RotateCcw, Sparkles, Volume2 } from "lucide-react";
import type { ReactNode } from "react";
import { THEMES, usePrefersReducedMotion, useSettings, type Motion, type Theme } from "@/lib/settings";
import { Button } from "@/components/ui/kit";

export function SettingsApp() {
  const s = useSettings();
  const prefersReduced = usePrefersReducedMotion();

  return (
    <div className="@container px-5 py-6 @2xl:px-8 @2xl:py-8">
      <h2 className="font-display text-[26px] font-semibold tracking-[-0.02em] text-white">Settings</h2>
      <p className="mt-1 text-[14px] text-[var(--text-dim)]">Saved on this device.</p>

      <div className="mt-6 flex flex-col gap-6">
        <Group icon={<ImageIcon size={17} />} title="Wallpaper">
          <Row
            title="Animated wallpaper"
            desc="A looping video of the black hole behind the desktop. Turn off for a still image."
            control={<Toggle label="Animated wallpaper" checked={s.wallpaper3d} onChange={(v) => s.set({ wallpaper3d: v })} />}
          />
          <div className="px-4 pt-1 pb-4">
            <p className="mb-2.5 text-[13px] text-[var(--text)]">Appearance</p>
            <div role="radiogroup" aria-label="Wallpaper appearance" className="grid grid-cols-3 gap-2.5 @lg:max-w-md">
              {(Object.keys(THEMES) as Theme[]).map((t) => (
                <button
                  key={t}
                  type="button"
                  role="radio"
                  aria-checked={s.theme === t}
                  onClick={() => s.set({ theme: t })}
                  className={`group rounded-xl border p-1.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-[var(--cyan)] ${
                    s.theme === t ? "border-[var(--cyan)]/70 bg-white/[.06]" : "border-white/10 hover:border-white/25"
                  }`}
                >
                  <span className="block aspect-[16/10] rounded-lg" style={{ background: THEMES[t].swatch }} />
                  <span className="mt-1.5 block px-1 text-[12px] text-[var(--text)]">{THEMES[t].name}</span>
                </button>
              ))}
            </div>
          </div>
        </Group>

        <Group icon={<Sparkles size={17} />} title="Motion">
          <div className="px-4 py-4">
            <p className="text-[13px] text-[var(--text)]">Animation intensity</p>
            <p className="mt-0.5 text-[12px] text-[var(--text-dim)]">
              {prefersReduced
                ? "Your device asks for reduced motion, so animations stay minimal regardless of this setting."
                : "How much windows and the wallpaper move."}
            </p>
            <div role="radiogroup" aria-label="Animation intensity" className="mt-3 inline-flex rounded-lg border border-white/10 p-0.5">
              {(["reduced", "balanced", "full"] as Motion[]).map((m) => (
                <button
                  key={m}
                  type="button"
                  role="radio"
                  aria-checked={s.motion === m}
                  onClick={() => s.set({ motion: m })}
                  className={`h-8 rounded-md px-3.5 text-[13px] capitalize transition-colors focus-visible:outline-2 focus-visible:outline-[var(--cyan)] ${
                    s.motion === m ? "bg-[var(--cyan)] font-medium text-[#07080B]" : "text-[var(--text-dim)] hover:text-[var(--text)]"
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>
        </Group>

        <Group icon={<Gauge size={17} />} title="Performance">
          <Row
            title="Performance mode"
            desc="Lowers wallpaper resolution and particle count, and turns off blur. Good for older laptops and battery life."
            control={<Toggle label="Performance mode" checked={s.performance} onChange={(v) => s.set({ performance: v })} />}
          />
        </Group>

        <Group icon={<Volume2 size={17} />} title="Sound">
          <Row
            title="Sound effects"
            desc="Soft clicks when opening and closing apps. Off by default."
            control={<Toggle label="Sound effects" checked={s.sound} onChange={(v) => s.set({ sound: v })} />}
          />
        </Group>

        <div>
          <Button icon={<RotateCcw size={14} />} variant="ghost" onClick={s.reset}>
            Restore defaults
          </Button>
        </div>
      </div>
    </div>
  );
}

function Group({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <section aria-label={title}>
      <h3 className="mb-2 flex items-center gap-2 text-[13px] font-semibold text-[var(--text)]">
        <span className="text-[var(--cyan)]" aria-hidden="true">
          {icon}
        </span>
        {title}
      </h3>
      <div className="divide-y divide-white/[.06] rounded-xl border border-white/[.08] bg-white/[.03]">{children}</div>
    </section>
  );
}

function Row({ title, desc, control }: { title: string; desc: string; control: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 px-4 py-3.5">
      <div className="min-w-0">
        <p className="text-[13px] text-[var(--text)]">{title}</p>
        <p className="mt-0.5 max-w-[56ch] text-[12px] leading-relaxed text-[var(--text-dim)]">{desc}</p>
      </div>
      {control}
    </div>
  );
}

function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative h-6 w-11 shrink-0 rounded-full border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--cyan)] ${
        checked ? "border-transparent bg-[var(--cyan)]" : "border-white/25 bg-transparent"
      }`}
    >
      <span
        aria-hidden="true"
        className={`absolute top-1/2 size-4 -translate-y-1/2 rounded-full transition-[left,background] duration-200 ${
          checked ? "left-[22px] bg-[#07080B]" : "left-[3px] bg-[var(--text-dim)]"
        }`}
      />
      <span className="sr-only">{checked ? "On" : "Off"}</span>
    </button>
  );
}
