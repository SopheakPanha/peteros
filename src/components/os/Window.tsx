"use client";

import { motion } from "motion/react";
import { Copy, Minus, Square, X } from "lucide-react";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { APPS, type AppId } from "@/lib/apps";
import { clampGeom, TASKBAR_SPACE, useOS, useOSStore, workArea, type Geom, type Snap, type Win } from "@/lib/store";
import { useMotionLevel } from "@/lib/settings";
import { play } from "@/lib/sound";

type Edge = "n" | "s" | "e" | "w" | "ne" | "nw" | "se" | "sw";
type Preview = "left" | "right" | "max" | null;

const EDGES: { edge: Edge; className: string }[] = [
  { edge: "n", className: "top-0 left-2 right-2 h-1.5 cursor-ns-resize" },
  { edge: "s", className: "bottom-0 left-2 right-2 h-1.5 cursor-ns-resize" },
  { edge: "e", className: "right-0 top-2 bottom-2 w-1.5 cursor-ew-resize" },
  { edge: "w", className: "left-0 top-2 bottom-2 w-1.5 cursor-ew-resize" },
  { edge: "ne", className: "right-0 top-0 h-3 w-3 cursor-nesw-resize" },
  { edge: "nw", className: "left-0 top-0 h-3 w-3 cursor-nwse-resize" },
  { edge: "se", className: "right-0 bottom-0 h-3 w-3 cursor-nwse-resize" },
  { edge: "sw", className: "left-0 bottom-0 h-3 w-3 cursor-nesw-resize" },
];

function snapGeom(snap: Exclude<Snap, null>): Geom {
  const a = workArea();
  const half = Math.round(a.w / 2);
  return snap === "left" ? { x: 0, y: 0, w: half, h: a.h } : { x: half, y: 0, w: a.w - half, h: a.h };
}

export function Window({
  win,
  icon,
  title,
  children,
  bodyClassName = "",
}: {
  win: Win;
  icon: ReactNode;
  title: string;
  children: ReactNode;
  bodyClassName?: string;
}) {
  const store = useOSStore();
  const z = useOS((s) => s.z.indexOf(win.id));
  const focused = useOS((s) => s.focused === win.id);
  const isMobile = useOS((s) => s.isMobile);
  const motionLevel = useMotionLevel();
  const ref = useRef<HTMLDivElement>(null);
  const [preview, setPreview] = useState<Preview>(null);
  const [interacting, setInteracting] = useState(false);
  const meta = APPS[win.id];
  const titleId = `win-title-${win.id}`;

  // Measure server-rendered (centered) windows once on the client.
  useLayoutEffect(() => {
    if (win.geom) return;
    const el = ref.current;
    const a = workArea();
    const w = Math.min(meta.size.w, a.w - 32);
    const h = Math.min(meta.size.h, a.h - 32);
    const rect = el?.getBoundingClientRect();
    store.getState().setGeom(
      win.id,
      clampGeom({ x: rect ? rect.left : (a.w - w) / 2, y: rect ? rect.top : (a.h - h) / 2, w, h }, win.id),
    );
  }, [win.geom, win.id, meta.size, store]);

  // Move keyboard focus into newly focused windows (not on every re-render).
  useEffect(() => {
    if (focused && ref.current && !ref.current.contains(document.activeElement)) {
      ref.current.focus({ preventScroll: true });
    }
  }, [focused]);

  // Keep windows on screen when the viewport shrinks.
  useEffect(() => {
    const onResize = () => {
      const s = store.getState();
      const w = s.wins.find((x) => x.id === win.id);
      if (!w?.geom) return;
      if (w.snap) s.setGeom(win.id, snapGeom(w.snap));
      else s.setGeom(win.id, clampGeom(w.geom, win.id));
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [store, win.id]);

  const focus = useCallback(() => store.getState().focus(win.id), [store, win.id]);

  /* ------------------------------ dragging ------------------------------ */
  const startDrag = (e: React.PointerEvent) => {
    if (isMobile || e.button !== 0) return;
    if ((e.target as HTMLElement).closest("button")) return;
    const el = ref.current;
    const state = store.getState().wins.find((w) => w.id === win.id);
    if (!el || !state?.geom) return;
    e.preventDefault();
    focus();

    const startX = e.clientX;
    const startY = e.clientY;
    let base: Geom = state.geom;
    let detached = !(state.maximized || state.snap);
    let current = base;
    let pv: Preview = null;
    let moved = false;

    const onMove = (ev: PointerEvent) => {
      const dx = ev.clientX - startX;
      const dy = ev.clientY - startY;
      if (!moved && Math.hypot(dx, dy) < 4) return;
      if (!moved) {
        moved = true;
        setInteracting(true);
      }
      if (!detached) {
        // Pull a maximized/snapped window off the edge, keeping the cursor
        // at the same relative spot on the title bar.
        const rect = el.getBoundingClientRect();
        const ratio = (startX - rect.left) / rect.width;
        const restored = state.geom!;
        base = { ...restored, x: startX - restored.w * ratio, y: Math.max(0, startY - 18) };
        detached = true;
        store.getState().setGeom(win.id, base, { snap: null, maximized: false });
      }
      current = clampGeom({ ...base, x: base.x + dx, y: base.y + dy }, win.id);
      el.style.left = `${current.x}px`;
      el.style.top = `${current.y}px`;
      const a = workArea();
      const next: Preview = ev.clientY <= 2 ? "max" : ev.clientX <= 4 ? "left" : ev.clientX >= a.w - 4 ? "right" : null;
      if (next !== pv) {
        pv = next;
        setPreview(next);
      }
    };
    const onUp = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      setInteracting(false);
      setPreview(null);
      if (!moved) return;
      const s = store.getState();
      if (pv === "max") s.setGeom(win.id, current, { maximized: true, snap: null });
      else if (pv === "left" || pv === "right") s.setGeom(win.id, current, { snap: pv, maximized: false });
      else s.setGeom(win.id, current);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
  };

  /* ------------------------------ resizing ------------------------------ */
  const startResize = (edge: Edge) => (e: React.PointerEvent) => {
    if (isMobile || e.button !== 0) return;
    const el = ref.current;
    const state = store.getState().wins.find((w) => w.id === win.id);
    if (!el || !state) return;
    e.preventDefault();
    e.stopPropagation();
    focus();
    setInteracting(true);
    const rect = el.getBoundingClientRect();
    const base: Geom = { x: rect.left, y: rect.top, w: rect.width, h: rect.height };
    const min = meta.minSize;
    const sx = e.clientX;
    const sy = e.clientY;
    let current = base;
    if (state.maximized || state.snap) store.getState().setGeom(win.id, base, { maximized: false, snap: null });

    const onMove = (ev: PointerEvent) => {
      const dx = ev.clientX - sx;
      const dy = ev.clientY - sy;
      let { x, y, w, h } = base;
      if (edge.includes("e")) w = Math.max(min.w, base.w + dx);
      if (edge.includes("s")) h = Math.max(min.h, base.h + dy);
      if (edge.includes("w")) {
        w = Math.max(min.w, base.w - dx);
        x = base.x + base.w - w;
      }
      if (edge.includes("n")) {
        h = Math.max(min.h, base.h - dy);
        y = Math.max(0, base.y + base.h - h);
      }
      current = { x, y, w, h };
      Object.assign(el.style, { left: `${x}px`, top: `${y}px`, width: `${w}px`, height: `${h}px` });
    };
    const onUp = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      setInteracting(false);
      store.getState().setGeom(win.id, clampGeom(current, win.id));
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  };

  /* --------------------------- keyboard moving --------------------------- */
  const onTitleKey = (e: React.KeyboardEvent) => {
    const s = store.getState();
    const w = s.wins.find((x) => x.id === win.id);
    if (!w?.geom || isMobile) return;
    if (e.key === "Enter") {
      e.preventDefault();
      s.toggleMaximize(win.id);
      return;
    }
    const step = 24;
    const delta: Record<string, [number, number]> = {
      ArrowLeft: [-step, 0],
      ArrowRight: [step, 0],
      ArrowUp: [0, -step],
      ArrowDown: [0, step],
    };
    const d = delta[e.key];
    if (!d) return;
    e.preventDefault();
    const g = e.shiftKey
      ? { ...w.geom, w: w.geom.w + d[0], h: w.geom.h + d[1] }
      : { ...w.geom, x: w.geom.x + d[0], y: w.geom.y + d[1] };
    s.setGeom(win.id, clampGeom(g, win.id), { maximized: false, snap: null });
  };

  /* ------------------------------ layout ------------------------------ */
  const g = win.geom;
  const style: React.CSSProperties = win.maximized
    ? { left: 0, top: 0, width: "100%", height: `calc(100% - ${TASKBAR_SPACE}px)` }
    : win.snap && g
      ? (() => {
          const sg = snapGeom(win.snap);
          return { left: sg.x, top: sg.y, width: sg.w, height: sg.h };
        })()
      : g
        ? { left: g.x, top: g.y, width: g.w, height: g.h }
        : {
            // Server render: centered, sized by the app's defaults.
            left: `max(16px, calc(50% - ${meta.size.w / 2}px - 70px))`,
            top: `max(16px, calc(50% - ${meta.size.h / 2 + TASKBAR_SPACE / 2}px - 50px))`,
            width: `min(${meta.size.w}px, calc(100% - 32px))`,
            height: `min(${meta.size.h}px, calc(100% - ${TASKBAR_SPACE + 32}px))`,
          };

  const fullBleed = win.maximized || isMobile;
  const reduced = motionLevel === "reduced";
  const transition = reduced
    ? { duration: 0 }
    : { type: "spring" as const, stiffness: motionLevel === "full" ? 420 : 520, damping: 36, mass: 0.8 };

  return (
    <>
      <motion.div
        ref={ref}
        role="dialog"
        aria-labelledby={titleId}
        aria-hidden={win.minimized || undefined}
        inert={win.minimized || undefined}
        tabIndex={-1}
        data-window={win.id}
        data-focused={focused || undefined}
        onPointerDownCapture={focus}
        className={`os-window glass-window absolute flex flex-col overflow-hidden outline-none ${
          fullBleed ? "rounded-none" : "rounded-[14px]"
        } ${focused ? "is-focused" : ""} ${interacting ? "select-none" : ""} ${
          !interacting && !reduced ? "transition-[left,top,width,height] duration-200 ease-out" : ""
        }`}
        style={{ ...style, zIndex: 10 + z }}
        initial={reduced ? false : { opacity: 0, scale: 0.94, y: 14 }}
        animate={
          win.minimized
            ? { opacity: 0, scale: 0.86, y: 80, transitionEnd: { visibility: "hidden" } }
            : { opacity: 1, scale: 1, y: 0, visibility: "visible" }
        }
        exit={reduced ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, scale: 0.95, transition: { duration: 0.14 } }}
        transition={transition}
      >
        {/* Title bar */}
        <div
          className="titlebar flex h-11 shrink-0 items-center gap-2.5 pl-3.5 select-none"
          onPointerDown={startDrag}
          onDoubleClick={(e) => {
            if (!isMobile && !(e.target as HTMLElement).closest("button")) store.getState().toggleMaximize(win.id);
          }}
        >
          <span className="grid size-5 shrink-0 place-items-center">{icon}</span>
          <h2
            id={titleId}
            tabIndex={isMobile ? -1 : 0}
            onKeyDown={onTitleKey}
            title="Drag to move. With the title focused: arrow keys move, Shift + arrows resize, Enter maximizes."
            className="min-w-0 flex-1 truncate rounded text-[13px] font-medium text-[var(--text-dim)] outline-none focus-visible:ring-2 focus-visible:ring-[var(--cyan)] [.is-focused_&]:text-[var(--text)]"
          >
            {title}
          </h2>
          <div className="flex h-full items-stretch">
            {!isMobile && (
              <>
                <TitleButton label={`Minimize ${title}`} onClick={() => store.getState().minimize(win.id)}>
                  <Minus size={16} strokeWidth={1.6} />
                </TitleButton>
                <TitleButton
                  label={win.maximized ? `Restore ${title}` : `Maximize ${title}`}
                  onClick={() => store.getState().toggleMaximize(win.id)}
                >
                  {win.maximized ? (
                    <Copy size={13} strokeWidth={1.6} className="-scale-x-100" />
                  ) : (
                    <Square size={12} strokeWidth={1.7} />
                  )}
                </TitleButton>
              </>
            )}
            <TitleButton
              label={`Close ${title}`}
              danger
              onClick={() => {
                play("close");
                store.getState().close(win.id);
              }}
            >
              <X size={17} strokeWidth={1.6} />
            </TitleButton>
          </div>
        </div>

        <div className={`window-body relative min-h-0 flex-1 overflow-auto ${bodyClassName}`}>{children}</div>

        {!fullBleed && !win.snap &&
          EDGES.map(({ edge, className }) => (
            <div key={edge} aria-hidden="true" className={`absolute z-10 ${className}`} onPointerDown={startResize(edge)} />
          ))}
      </motion.div>

      {preview && typeof document !== "undefined" && createPortal(<SnapPreview kind={preview} />, document.body)}
    </>
  );
}

function TitleButton({
  label,
  onClick,
  danger,
  children,
}: {
  label: string;
  onClick: () => void;
  danger?: boolean;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label.split(" ")[0]}
      onClick={onClick}
      className={`grid w-[46px] place-items-center text-[var(--text-dim)] transition-colors hover:text-white focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--cyan)] ${
        danger ? "hover:bg-[#E5323F] active:bg-[#C42B36]" : "hover:bg-white/8 active:bg-white/5"
      } max-md:w-12`}
    >
      {children}
    </button>
  );
}

function SnapPreview({ kind }: { kind: Exclude<Preview, null> }) {
  const a = workArea();
  const s =
    kind === "max"
      ? { left: 8, top: 8, width: a.w - 16, height: a.h - 16 }
      : kind === "left"
        ? { left: 8, top: 8, width: a.w / 2 - 12, height: a.h - 16 }
        : { left: a.w / 2 + 4, top: 8, width: a.w / 2 - 12, height: a.h - 16 };
  return (
    <div
      aria-hidden="true"
      className="snap-preview pointer-events-none fixed z-[9000] rounded-2xl border border-[var(--cyan)]/40 bg-[var(--cyan)]/10 backdrop-blur-md"
      style={s}
    />
  );
}

export type { AppId };
