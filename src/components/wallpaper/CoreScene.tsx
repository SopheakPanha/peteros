"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { coreFragment, coreVertex, particleFragment, particleVertex } from "./shaders";

export type SceneQuality = "high" | "medium" | "low";

export type SceneProps = {
  core: string;
  rim: string;
  /** 0 = frozen, 1 = full motion */
  speed: number;
  quality: SceneQuality;
  compact: boolean;
  paused: boolean;
  onReady?: () => void;
};

const Q = {
  high: { particles: 1800, detail: 48, shards: 16, dpr: 1.75 },
  medium: { particles: 1000, detail: 32, shards: 10, dpr: 1.25 },
  low: { particles: 450, detail: 20, shards: 0, dpr: 1 },
} as const;

/** Shared pointer position, normalised to -1..1. */
const pointer = { x: 0, y: 0 };

function makeGlowTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d")!;
  const grad = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  grad.addColorStop(0, "rgba(255,255,255,1)");
  grad.addColorStop(0.18, "rgba(255,255,255,.55)");
  grad.addColorStop(0.45, "rgba(255,255,255,.12)");
  grad.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function Core({ core, rim, speed, detail }: { core: THREE.Color; rim: THREE.Color; speed: number; detail: number }) {
  const mesh = useRef<THREE.Mesh>(null);
  const shell = useRef<THREE.LineSegments>(null);
  const t = useRef(0);
  const uniforms = useMemo(
    () => ({ uTime: { value: 0 }, uAmp: { value: 0.055 }, uCore: { value: core.clone() }, uRim: { value: rim.clone() } }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );
  useEffect(() => {
    uniforms.uCore.value.copy(core);
    uniforms.uRim.value.copy(rim);
  }, [core, rim, uniforms]);

  const shellGeo = useMemo(() => new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(1.55, 1)), []);

  useFrame((_, dt) => {
    t.current += Math.min(dt, 0.05) * speed;
    uniforms.uTime.value = t.current + 4;
    if (mesh.current) {
      mesh.current.rotation.y = t.current * 0.12;
      mesh.current.rotation.x = Math.sin(t.current * 0.1) * 0.15;
    }
    if (shell.current) {
      shell.current.rotation.y = -t.current * 0.07;
      shell.current.rotation.z = t.current * 0.04;
    }
  });

  return (
    <group>
      <mesh ref={mesh}>
        <icosahedronGeometry args={[1, detail]} />
        <shaderMaterial vertexShader={coreVertex} fragmentShader={coreFragment} uniforms={uniforms} />
      </mesh>
      <lineSegments ref={shell} geometry={shellGeo}>
        <lineBasicMaterial color={rim} transparent opacity={0.22} blending={THREE.AdditiveBlending} depthWrite={false} />
      </lineSegments>
    </group>
  );
}

function Glow({ color, scale, opacity }: { color: THREE.Color; scale: number; opacity: number }) {
  const tex = useMemo(() => makeGlowTexture(), []);
  useEffect(() => () => tex.dispose(), [tex]);
  return (
    <sprite scale={[scale, scale, 1]}>
      <spriteMaterial map={tex} color={color} transparent opacity={opacity} blending={THREE.AdditiveBlending} depthWrite={false} />
    </sprite>
  );
}

function Rings({ core, rim, speed }: { core: THREE.Color; rim: THREE.Color; speed: number }) {
  const a = useRef<THREE.Mesh>(null);
  const b = useRef<THREE.Mesh>(null);
  const c = useRef<THREE.Mesh>(null);
  const t = useRef(0);
  useFrame((_, dt) => {
    t.current += Math.min(dt, 0.05) * speed;
    if (a.current) a.current.rotation.z = t.current * 0.18;
    if (b.current) b.current.rotation.z = -t.current * 0.11;
    if (c.current) c.current.rotation.z = t.current * 0.07;
  });
  const mat = (color: THREE.Color, opacity: number) => (
    <meshBasicMaterial color={color} transparent opacity={opacity} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} />
  );
  return (
    <group rotation={[1.15, 0.25, 0]}>
      <mesh ref={a}>
        <torusGeometry args={[1.95, 0.008, 8, 220]} />
        {mat(core, 0.42)}
      </mesh>
      <mesh ref={b} rotation={[0.35, -0.2, 0]}>
        <torusGeometry args={[2.45, 0.005, 8, 240]} />
        {mat(rim, 0.45)}
      </mesh>
      <mesh ref={c} rotation={[-0.25, 0.4, 0]}>
        <ringGeometry args={[2.9, 2.93, 180, 1, 0, Math.PI * 1.35]} />
        {mat(core, 0.25)}
      </mesh>
    </group>
  );
}

function Shards({ count, core, rim, speed }: { count: number; core: THREE.Color; rim: THREE.Color; speed: number }) {
  const group = useRef<THREE.Group>(null);
  const t = useRef(0);
  const shards = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => {
        const r = 2.6 + ((i * 37) % 17) / 10;
        const a = (i / count) * Math.PI * 2;
        return {
          pos: [Math.cos(a) * r, ((i * 53) % 21) / 10 - 1, Math.sin(a) * r] as [number, number, number],
          s: 0.05 + ((i * 29) % 9) / 90,
          spin: 0.3 + ((i * 13) % 7) / 10,
          tint: i % 3 === 0,
        };
      }),
    [count],
  );
  useFrame((_, dt) => {
    t.current += Math.min(dt, 0.05) * speed;
    const g = group.current;
    if (!g) return;
    g.rotation.y = t.current * 0.05;
    g.children.forEach((m, i) => {
      m.rotation.x = t.current * shards[i].spin;
      m.rotation.y = t.current * shards[i].spin * 0.7;
    });
  });
  if (!count) return null;
  return (
    <group ref={group} rotation={[0.25, 0, 0.1]}>
      {shards.map((s, i) => (
        <mesh key={i} position={s.pos} scale={s.s}>
          <octahedronGeometry args={[1, 0]} />
          <meshStandardMaterial
            color="#1A2448"
            emissive={s.tint ? rim : core}
            emissiveIntensity={0.55}
            metalness={0.6}
            roughness={0.25}
            flatShading
          />
        </mesh>
      ))}
    </group>
  );
}

function Particles({ count, a, b, speed }: { count: number; a: THREE.Color; b: THREE.Color; speed: number }) {
  const t = useRef(0);
  const { gl } = useThree();
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);
    const size = new Float32Array(count);
    const seed = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      // Distribute in a thick shell around the core, denser near it.
      const r = 2.2 + Math.pow(Math.random(), 1.6) * 9;
      const th = Math.random() * Math.PI * 2;
      const ph = Math.acos(2 * Math.random() - 1);
      pos[i * 3] = r * Math.sin(ph) * Math.cos(th);
      pos[i * 3 + 1] = r * Math.cos(ph) * 0.6;
      pos[i * 3 + 2] = r * Math.sin(ph) * Math.sin(th);
      size[i] = 0.6 + Math.random() * 1.8;
      seed[i] = Math.random();
    }
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("aSize", new THREE.BufferAttribute(size, 1));
    g.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1));
    return g;
  }, [count]);
  useEffect(() => () => geo.dispose(), [geo]);
  const uniforms = useMemo(
    () => ({ uTime: { value: 0 }, uPixel: { value: gl.getPixelRatio() }, uA: { value: a.clone() }, uB: { value: b.clone() } }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );
  useEffect(() => {
    uniforms.uA.value.copy(a);
    uniforms.uB.value.copy(b);
  }, [a, b, uniforms]);
  useFrame((_, dt) => {
    t.current += Math.min(dt, 0.05) * speed;
    uniforms.uTime.value = t.current + 10;
    uniforms.uPixel.value = gl.getPixelRatio();
  });
  return (
    <points geometry={geo}>
      <shaderMaterial
        vertexShader={particleVertex}
        fragmentShader={particleFragment}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

/** Gentle camera parallax that follows the pointer. */
function Rig({ speed }: { speed: number }) {
  const { camera } = useThree();
  useFrame((_, dt) => {
    const k = 1 - Math.pow(0.02, Math.min(dt, 0.05));
    const strength = speed > 0 ? 0.55 : 0;
    camera.position.x += (pointer.x * strength - camera.position.x) * k;
    camera.position.y += (0.15 + pointer.y * strength * 0.6 - camera.position.y) * k;
    camera.lookAt(0, 0, 0);
  });
  return null;
}

/** Steps resolution down if the device can't hold a smooth frame rate. */
function AdaptiveDpr({ max }: { max: number }) {
  const { setDpr } = useThree();
  const frames = useRef<number[]>([]);
  const dpr = useRef(Math.min(max, typeof window !== "undefined" ? window.devicePixelRatio : 1));
  useEffect(() => setDpr(dpr.current), [setDpr]);
  useFrame((_, dt) => {
    const f = frames.current;
    f.push(dt);
    if (f.length < 90) return;
    const avg = f.reduce((a, b) => a + b, 0) / f.length;
    frames.current = [];
    if (avg > 1 / 40 && dpr.current > 0.75) {
      dpr.current = Math.max(0.75, dpr.current - 0.25);
      setDpr(dpr.current);
    }
  });
  return null;
}

/** Reports readiness once real frames have been drawn (shaders compiled), so the fade-in never shows an empty canvas. */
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

function Scene(props: SceneProps & { cfg: (typeof Q)[SceneQuality] }) {
  const { compact, speed, cfg } = props;
  const core = useMemo(() => new THREE.Color(props.core), [props.core]);
  const rim = useMemo(() => new THREE.Color(props.rim), [props.rim]);
  const { size } = useThree();
  const wide = size.width / size.height;
  const offsetX = compact ? 0 : Math.min(2.2, Math.max(0, (wide - 1.1) * 1.5));
  const offsetY = compact ? -0.75 : 0.15;
  const scale = compact ? 0.62 : 1;

  return (
    <>
      <ambientLight intensity={0.25} />
      <pointLight position={[3, 2, 4]} intensity={30} color={core} />
      <pointLight position={[-4, -2, 2]} intensity={22} color={rim} />
      <Rig speed={speed} />
      <ReadySignal onReady={props.onReady} />
      <AdaptiveDpr max={cfg.dpr} />
      <group position={[offsetX, offsetY, 0]} scale={scale}>
        <Glow color={rim} scale={10} opacity={0.42} />
        <Glow color={core} scale={4.8} opacity={0.75} />
        <Core core={core} rim={rim} speed={speed} detail={cfg.detail} />
        <Rings core={core} rim={rim} speed={speed} />
        <Shards count={compact ? Math.min(cfg.shards, 6) : cfg.shards} core={core} rim={rim} speed={speed} />
      </group>
      <Particles count={compact ? Math.round(cfg.particles * 0.5) : cfg.particles} a={core} b={rim} speed={speed} />
    </>
  );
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
      // A frozen scene renders on demand (once, then when props change).
      frameloop={frozen ? "demand" : "always"}
      dpr={[0.75, cfg.dpr]}
      camera={{ position: [0, 0.15, 7.2], fov: 45, near: 0.1, far: 60 }}
      gl={{ antialias: props.quality !== "low", alpha: true, powerPreference: "high-performance", stencil: false }}
      onCreated={({ gl }) => gl.setClearColor(0x000000, 0)}
      aria-hidden="true"
    >
      <Scene {...props} cfg={cfg} />
    </Canvas>
  );
}
