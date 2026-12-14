"use client";

// Live (real-time) version of the black hole wallpaper. Not used by default: the desktop plays a
// pre-rendered loop of the same shader instead, which is far lighter. Kept for reference and experiments.

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { blackHoleFragment, blackHoleVertex } from "./shaders";

export type SceneQuality = "high" | "medium" | "low";

export type DiskPalette = { hot: string; warm: string; dust: string };

export type SceneProps = {
  palette: DiskPalette;
  /** 0 = frozen, 1 = full motion */
  speed: number;
  quality: SceneQuality;
  compact: boolean;
  paused: boolean;
  onReady?: () => void;
};

// The shader ray traces every pixel, so it renders below screen resolution and is upscaled.
// That keeps it smooth on laptops; the soft, glowing image hides the lower resolution well.
const Q = {
  high: { steps: 220, octaves: 5, dpr: 1, minDpr: 0.5, fps: 40 },
  medium: { steps: 150, octaves: 4, dpr: 0.75, minDpr: 0.5, fps: 30 },
  low: { steps: 110, octaves: 3, dpr: 0.5, minDpr: 0.4, fps: 24 },
} as const;

/** Shared pointer position, normalised to -1..1. */
const pointer = { x: 0, y: 0 };

function BlackHole({ palette, speed, compact, cfg }: SceneProps & { cfg: (typeof Q)[SceneQuality] }) {
  const { gl, size } = useThree();
  const time = useRef(6);
  const look = useRef(new THREE.Vector2());

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: blackHoleVertex,
        fragmentShader: blackHoleFragment,
        defines: { STEPS: cfg.steps, OCTAVES: cfg.octaves },
        depthTest: false,
        depthWrite: false,
        uniforms: {
          uRes: { value: new THREE.Vector2(1, 1) },
          uTime: { value: 0 },
          uCenter: { value: new THREE.Vector2(0.6, 0.5) },
          uZoom: { value: 1 },
          uLook: { value: new THREE.Vector2() },
          uHot: { value: new THREE.Color(palette.hot) },
          uWarm: { value: new THREE.Color(palette.warm) },
          uDust: { value: new THREE.Color(palette.dust) },
          uExposure: { value: 1.15 },
          uLoop: { value: 20 },
        },
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [cfg.steps, cfg.octaves],
  );
  useEffect(() => () => material.dispose(), [material]);

  useEffect(() => {
    material.uniforms.uHot.value.set(palette.hot);
    material.uniforms.uWarm.value.set(palette.warm);
    material.uniforms.uDust.value.set(palette.dust);
  }, [material, palette.hot, palette.warm, palette.dust]);

  // Composition: off to the right on wide screens (the icons and Welcome window sit on the left),
  // centred and a little smaller on phones.
  useEffect(() => {
    const wide = size.width / size.height;
    if (compact) {
      // Phones: below the icon grid, a little smaller so the whole halo fits the width.
      material.uniforms.uCenter.value.set(0.5, 0.36);
      material.uniforms.uZoom.value = wide < 0.8 ? 0.72 : 0.85;
    } else {
      material.uniforms.uCenter.value.set(wide > 1.5 ? 0.68 : wide > 1.25 ? 0.64 : 0.56, 0.5);
      material.uniforms.uZoom.value = 1;
    }
  }, [material, size.width, size.height, compact]);

  useFrame((_, dt) => {
    const step = Math.min(dt, 0.1);
    time.current += step * speed;
    const k = 1 - Math.pow(0.04, step);
    const target = speed > 0 ? pointer : { x: 0, y: 0 };
    look.current.x += (target.x - look.current.x) * k;
    look.current.y += (target.y - look.current.y) * k;
    const buf = gl.getDrawingBufferSize(material.uniforms.uRes.value as THREE.Vector2);
    material.uniforms.uRes.value.copy(buf);
    material.uniforms.uTime.value = time.current;
    material.uniforms.uLook.value.copy(look.current);
  });

  return (
    <mesh frustumCulled={false} material={material}>
      <planeGeometry args={[2, 2]} />
    </mesh>
  );
}

/** Steps resolution down if the device can't hold a smooth frame rate. */
function AdaptiveDpr({ max, min }: { max: number; min: number }) {
  const { setDpr } = useThree();
  const frames = useRef<number[]>([]);
  const dpr = useRef(max);
  useEffect(() => setDpr(dpr.current), [setDpr]);
  useFrame((_, dt) => {
    const f = frames.current;
    f.push(dt);
    if (f.length < 60) return;
    const avg = f.reduce((a, b) => a + b, 0) / f.length;
    frames.current = [];
    if (avg > 1 / 24 && dpr.current > min) {
      dpr.current = Math.max(min, dpr.current - 0.125);
      setDpr(dpr.current);
    }
  });
  return null;
}

/** Drives rendering at a fixed, modest frame rate: the disk moves slowly, so this saves a lot of GPU time. */
function FrameClock({ fps, running }: { fps: number; running: boolean }) {
  const { invalidate } = useThree();
  useEffect(() => {
    invalidate();
    if (!running) return;
    const id = window.setInterval(() => invalidate(), 1000 / fps);
    return () => clearInterval(id);
  }, [fps, running, invalidate]);
  return null;
}

/** Reports readiness once real frames have been drawn (shader compiled), so the fade-in never shows an empty canvas. */
function ReadySignal({ onReady }: { onReady?: () => void }) {
  const frames = useRef(0);
  const done = useRef(false);
  const { invalidate } = useThree();
  useEffect(() => {
    invalidate();
    const id = setTimeout(invalidate, 50);
    return () => clearTimeout(id);
  }, [invalidate]);
  useFrame(() => {
    if (done.current) return;
    frames.current += 1;
    if (frames.current >= 2) {
      done.current = true;
      onReady?.();
    } else invalidate();
  });
  return null;
}

export default function CoreScene(props: SceneProps) {
  const cfg = Q[props.quality];

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  const frozen = props.speed === 0 || props.paused;

  return (
    <Canvas
      frameloop="demand"
      dpr={cfg.dpr}
      gl={{ antialias: false, alpha: false, powerPreference: "high-performance", stencil: false, depth: false }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.NoToneMapping;
        gl.setClearColor(0x000000, 1);
      }}
      aria-hidden="true"
    >
      <FrameClock fps={cfg.fps} running={!frozen} />
      <ReadySignal onReady={props.onReady} />
      <AdaptiveDpr max={cfg.dpr} min={cfg.minDpr} />
      <BlackHole {...props} cfg={cfg} />
    </Canvas>
  );
}
