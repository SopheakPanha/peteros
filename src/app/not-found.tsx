import Link from "next/link";

export default function NotFound() {
  return (
    <main className="grid min-h-dvh place-items-center bg-[radial-gradient(80%_80%_at_60%_40%,#1A120C,#050403)] p-6">
      <div className="glass-panel w-full max-w-md rounded-2xl p-8 text-center">
        <p className="font-display text-[22px] font-semibold text-white">This page isn&apos;t on Peter&apos;s machine.</p>
        <p className="mt-2 text-[14px] text-[var(--text-dim)]">The link may be old, or the project was renamed.</p>
        <Link
          href="/"
          className="mt-6 inline-flex h-9 items-center rounded-lg bg-[var(--cyan)] px-4 text-[13px] font-medium text-[#07080B] hover:brightness-110"
        >
          Go to the desktop
        </Link>
      </div>
    </main>
  );
}
