"use client";

import { useSettings } from "./settings";

/**
 * Tiny synthesized UI sounds (no audio files to download).
 * Silent unless the visitor turns sound on in Settings.
 */
let ctx: AudioContext | null = null;

type Cue = "open" | "close" | "click" | "error";

const CUES: Record<Cue, { f: [number, number]; d: number; type: OscillatorType; g: number }> = {
  open: { f: [520, 880], d: 0.14, type: "sine", g: 0.05 },
  close: { f: [700, 380], d: 0.12, type: "sine", g: 0.045 },
  click: { f: [1200, 1100], d: 0.04, type: "triangle", g: 0.03 },
  error: { f: [260, 180], d: 0.18, type: "square", g: 0.025 },
};

export function play(cue: Cue) {
  if (typeof window === "undefined" || !useSettings.getState().sound) return;
  try {
    ctx ??= new AudioContext();
    const { f, d, type, g } = CUES[cue];
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(f[0], t);
    osc.frequency.exponentialRampToValueAtTime(f[1], t + d);
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(g, t + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + d);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + d + 0.02);
  } catch {
    /* audio unavailable */
  }
}
