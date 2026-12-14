"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { profile } from "@/content/profile";
import { projects } from "@/content/projects";
import { skillGroups } from "@/content/skills";
import { useLaunch, type LaunchKey } from "@/components/os/launchables";

/**
 * A portfolio shell. It only understands the commands defined below —
 * nothing typed here is ever evaluated or sent anywhere.
 */

type Line = { id: number; kind: "in" | "out" | "err"; body: ReactNode };

const C = ({ children }: { children: ReactNode }) => <span className="text-[var(--cyan)]">{children}</span>;
const V = ({ children }: { children: ReactNode }) => <span className="text-[var(--cyan)]">{children}</span>;
const D = ({ children }: { children: ReactNode }) => <span className="text-[#8F94A0]">{children}</span>;

const OPENABLE: Record<string, LaunchKey> = {
  about: "about",
  projects: "projects",
  skills: "skills",
  resume: "resume",
  contact: "contact",
  settings: "settings",
  explorer: "explorer",
  github: "github",
  linkedin: "linkedin",
  ...Object.fromEntries(projects.map((p) => [p.slug, `project:${p.slug}` as LaunchKey])),
};

const COMMANDS: { name: string; desc: string }[] = [
  { name: "help", desc: "list commands" },
  { name: "about", desc: "who Peter is" },
  { name: "projects", desc: "list projects (projects <name> for details)" },
  { name: "skills", desc: "technologies by category" },
  { name: "resume", desc: "open the resume viewer" },
  { name: "contact", desc: "ways to get in touch" },
  { name: "whoami", desc: "print the current user" },
  { name: "open", desc: "open an app or project, e.g. open kart-me" },
  { name: "clear", desc: "clear the screen" },
];

let nextId = 0;

export function Terminal() {
  const launch = useLaunch();
  const [lines, setLines] = useState<Line[]>(() => [
    {
      id: nextId++,
      kind: "out",
      body: (
        <>
          <span className="text-white">PeterOS Terminal</span> <D>— a portfolio shell, not a real system shell.</D>
          {"\n"}Type <C>help</C> to see what it can do.
        </>
      ),
    },
  ]);
  const [value, setValue] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [hIdx, setHIdx] = useState(-1);
  const input = useRef<HTMLInputElement>(null);
  const scroller = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight });
  }, [lines]);

  const out = (body: ReactNode, kind: Line["kind"] = "out"): Line => ({ id: nextId++, kind, body });

  const run = (raw: string): Line[] | "clear" => {
    const [cmd = "", ...args] = raw.trim().split(/\s+/);
    const arg = args.join(" ").toLowerCase();
    switch (cmd.toLowerCase()) {
      case "":
        return [];
      case "help":
        return [
          out(
            <>
              {COMMANDS.map((c) => (
                <span key={c.name}>
                  <C>{c.name.padEnd(10)}</C>
                  <D>{c.desc}</D>
                  {"\n"}
                </span>
              ))}
              <D>Tip: ↑/↓ for history, Tab to complete.</D>
            </>,
          ),
        ];
      case "whoami":
        return [out(<>guest@peteros <D>— visiting {profile.name}&apos;s machine</D></>)];
      case "about":
        return [
          out(
            <>
              <span className="text-white">{profile.name}</span>
              {"\n"}
              <V>{profile.role}</V> <D>/</D> <V>{profile.aspiration}</V>
              {"\n\n"}
              {profile.intro}
              {"\n"}Interests: {profile.about.interests.map((i) => i.title.toLowerCase()).join(", ")}.
              {"\n\n"}
              <D>Run</D> <C>open about</C> <D>for the full profile.</D>
            </>,
          ),
        ];
      case "projects": {
        if (arg) {
          const p = projects.find((x) => x.slug === arg || x.name.toLowerCase() === arg || x.slug.startsWith(arg));
          if (!p) return [out(`projects: no project named "${arg}". Try: ${projects.map((x) => x.slug).join(", ")}`, "err")];
          return [
            out(
              <>
                <span className="text-white">{p.name}</span> <D>({p.kind})</D>
                {"\n"}
                {p.summary}
                {p.tech.length > 0 && (
                  <>
                    {"\n"}Stack: <V>{p.tech.join(", ")}</V>
                  </>
                )}
                {p.features.length > 0 && (
                  <>
                    {"\n"}
                    {p.features.map((f) => `  • ${f}\n`).join("")}
                  </>
                )}
                {"\n"}
                <D>Run</D> <C>open {p.slug}</C> <D>for the full write-up.</D>
              </>,
            ),
          ];
        }
        return [
          out(
            <>
              {projects.map((p) => (
                <span key={p.slug}>
                  <C>{p.slug.padEnd(24)}</C>
                  {p.tagline}
                  {"\n"}
                </span>
              ))}
              <D>Run</D> <C>projects &lt;name&gt;</C> <D>for details, or</D> <C>open projects</C>
              <D>.</D>
            </>,
          ),
        ];
      }
      case "skills":
        return [
          out(
            <>
              {skillGroups.map((g) => (
                <span key={g.id}>
                  <V>{g.title}</V>
                  {"\n  "}
                  {g.skills.map((s) => s.name).join(", ")}
                  {"\n"}
                </span>
              ))}
            </>,
          ),
        ];
      case "resume":
        launch("resume");
        return [out(profile.links.resume ? "Opening Resume…" : "Opening Resume… (the PDF isn't posted yet)")];
      case "contact": {
        const l = profile.links;
        const rows = [
          l.email && ["email", l.email],
          l.github && ["github", l.github],
          l.linkedin && ["linkedin", l.linkedin],
        ].filter(Boolean) as [string, string][];
        return [
          out(
            rows.length ? (
              <>
                {rows.map(([k, v]) => (
                  <span key={k}>
                    <C>{k.padEnd(10)}</C>
                    {v}
                    {"\n"}
                  </span>
                ))}
                <D>Run</D> <C>open contact</C> <D>to copy these.</D>
              </>
            ) : (
              <>
                Contact links are being added. <D>Run</D> <C>open contact</C> <D>for the latest.</D>
              </>
            ),
          ),
        ];
      }
      case "open": {
        if (!arg) return [out(`open: what should I open? Try: ${Object.keys(OPENABLE).slice(0, 8).join(", ")}…`, "err")];
        const key = OPENABLE[arg] ?? OPENABLE[Object.keys(OPENABLE).find((k) => k.startsWith(arg)) ?? ""];
        if (!key) return [out(`open: "${arg}" not found.`, "err")];
        launch(key);
        return [out(`Opening ${arg}…`)];
      }
      case "clear":
      case "cls":
        return "clear";
      case "sudo":
        return [out("sudo: nice try. This shell only knows portfolio commands.", "err")];
      case "ls":
      case "dir":
        return [out(<>Projects/ Documents/ <D>(this is a portfolio shell — try</D> <C>projects</C><D>)</D></>)];
      default:
        return [out(`${cmd}: command not found. Type "help" for the list.`, "err")];
    }
  };

  const submit = () => {
    const raw = value;
    setValue("");
    setHIdx(-1);
    if (raw.trim()) setHistory((h) => [...h.filter((x) => x !== raw), raw]);
    const res = run(raw);
    if (res === "clear") return setLines([]);
    setLines((l) => [...l, out(raw, "in"), ...res]);
  };

  const onKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") return submit();
    if (e.key === "ArrowUp") {
      e.preventDefault();
      if (!history.length) return;
      const i = hIdx < 0 ? history.length - 1 : Math.max(0, hIdx - 1);
      setHIdx(i);
      setValue(history[i]);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (hIdx < 0) return;
      const i = hIdx + 1;
      if (i >= history.length) {
        setHIdx(-1);
        setValue("");
      } else {
        setHIdx(i);
        setValue(history[i]);
      }
    } else if (e.key === "Tab") {
      e.preventDefault();
      const [cmd, ...rest] = value.split(" ");
      if (!rest.length) {
        const m = COMMANDS.map((c) => c.name).filter((n) => n.startsWith(cmd));
        if (m.length === 1) setValue(m[0] + " ");
        else if (m.length > 1) setLines((l) => [...l, out(m.join("  "))]);
      } else {
        const pool = cmd === "open" ? Object.keys(OPENABLE) : cmd === "projects" ? projects.map((p) => p.slug) : [];
        const part = rest.join(" ");
        const m = pool.filter((n) => n.startsWith(part));
        if (m.length === 1) setValue(`${cmd} ${m[0]}`);
        else if (m.length > 1) setLines((l) => [...l, out(m.join("  "))]);
      }
    } else if (e.key === "l" && e.ctrlKey) {
      e.preventDefault();
      setLines([]);
    }
  };

  return (
    <div
      className="flex h-full flex-col bg-[#070504]/80 font-mono text-[13px] leading-[1.6]"
      onMouseUp={() => {
        if (!window.getSelection()?.toString()) input.current?.focus();
      }}
    >
      <div ref={scroller} className="min-h-0 flex-1 overflow-y-auto px-4 pt-3" role="log" aria-live="polite" aria-label="Terminal output">
        {lines.map((l) => (
          <div key={l.id} className={`whitespace-pre-wrap break-words ${l.kind === "err" ? "text-[#FF8BA0]" : "text-[#E6E8EE]"} ${l.kind === "in" ? "mt-2" : ""}`}>
            {l.kind === "in" ? (
              <>
                <Prompt />
                {l.body}
              </>
            ) : (
              l.body
            )}
          </div>
        ))}
        <label className="mt-2 flex items-center pb-3">
          <Prompt />
          <span className="sr-only">Command</span>
          <input
            ref={input}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={onKey}
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            enterKeyHint="go"
            className="min-w-0 flex-1 bg-transparent text-white caret-[var(--cyan)] outline-none"
            autoFocus
          />
        </label>
      </div>
    </div>
  );
}

function Prompt() {
  return (
    <span className="mr-2 select-none" aria-hidden="true">
      <span className="text-[var(--cyan)]">guest</span>
      <span className="text-[#8F94A0]">@</span>
      <span className="text-[var(--violet)]">peteros</span>
      <span className="text-[#8F94A0]"> ~ $</span>
    </span>
  );
}
