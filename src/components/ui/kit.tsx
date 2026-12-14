"use client";

import { Check, Copy, ExternalLink } from "lucide-react";
import { useState, type ReactNode } from "react";

export const isDev = process.env.NODE_ENV === "development";

/** Dashed reminder shown only in `npm run dev` for content that hasn't been filled in. */
export function DevHint({ children }: { children: ReactNode }) {
  if (!isDev) return null;
  return (
    <p className="rounded-lg border border-dashed border-amber-300/40 bg-amber-300/[.06] px-3 py-2 text-[12px] text-amber-100/80">
      <span className="font-semibold text-amber-200">Add this: </span>
      {children}
    </p>
  );
}

export function Chip({ children, tone = "default" }: { children: ReactNode; tone?: "default" | "cyan" | "violet" }) {
  const cls =
    tone === "cyan"
      ? "border-[var(--cyan)]/30 bg-[var(--cyan)]/10 text-[var(--text)]"
      : tone === "violet"
        ? "border-[var(--violet)]/35 bg-[var(--violet)]/12 text-[var(--text)]"
        : "border-white/10 bg-white/[.05] text-[var(--text)]";
  return <span className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[12px] ${cls}`}>{children}</span>;
}

type BtnProps = {
  children: ReactNode;
  variant?: "primary" | "secondary" | "ghost";
  icon?: ReactNode;
  className?: string;
};

const btnBase =
  "inline-flex h-9 items-center justify-center gap-2 rounded-lg px-3.5 text-[13px] font-medium transition-[background,box-shadow,transform] active:scale-[.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--cyan)] disabled:pointer-events-none disabled:opacity-50";
const btnVariant = {
  primary:
    "bg-[var(--cyan)] text-[#07080B] shadow-[0_0_0_1px_rgba(255,255,255,.2)_inset,0_8px_24px_-10px_var(--cyan)] hover:brightness-110",
  secondary: "border border-white/12 bg-white/[.06] text-[var(--text)] hover:bg-white/[.1]",
  ghost: "text-[var(--text-dim)] hover:bg-white/[.06] hover:text-[var(--text)]",
};

export function Button({
  variant = "secondary",
  icon,
  className = "",
  children,
  ...rest
}: BtnProps & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type="button" className={`${btnBase} ${btnVariant[variant]} ${className}`} {...rest}>
      {icon}
      {children}
    </button>
  );
}

export function LinkButton({
  href,
  variant = "secondary",
  icon,
  className = "",
  children,
  download,
}: BtnProps & { href: string; download?: boolean }) {
  const external = /^https?:/.test(href);
  return (
    <a
      href={href}
      download={download || undefined}
      target={external || href.endsWith(".pdf") ? "_blank" : undefined}
      rel={external ? "noopener noreferrer" : undefined}
      className={`${btnBase} ${btnVariant[variant]} ${className}`}
    >
      {icon}
      {children}
      {external && <ExternalLink size={13} className="opacity-60" aria-hidden="true" />}
    </a>
  );
}

export function CopyButton({ value, label }: { value: string; label: string }) {
  const [copied, setCopied] = useState(false);
  const [failed, setFailed] = useState(false);
  return (
    <button
      type="button"
      aria-label={copied ? `${label} copied` : `Copy ${label}`}
      title={copied ? "Copied" : failed ? "Couldn't copy — select the text instead" : `Copy ${label}`}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value);
          setCopied(true);
          setFailed(false);
          setTimeout(() => setCopied(false), 1600);
        } catch {
          setFailed(true);
        }
      }}
      className="grid size-9 place-items-center rounded-lg text-[var(--text-dim)] transition-colors hover:bg-white/[.08] hover:text-[var(--text)] focus-visible:outline-2 focus-visible:outline-[var(--cyan)]"
    >
      {copied ? <Check size={16} className="text-[var(--cyan)]" /> : <Copy size={15} />}
      <span className="sr-only" aria-live="polite">
        {copied ? "Copied" : ""}
      </span>
    </button>
  );
}

export function SectionTitle({ children, id }: { children: ReactNode; id?: string }) {
  return (
    <h3 id={id} className="font-display text-[15px] font-semibold tracking-[-0.01em] text-[var(--text)]">
      {children}
    </h3>
  );
}
