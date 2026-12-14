"use client";

import { Download, ExternalLink, FileText, Minus, Plus } from "lucide-react";
import { useState } from "react";
import { profile } from "@/content/profile";
import { Button, DevHint, isDev } from "@/components/ui/kit";
import { useLaunch } from "@/components/os/launchables";

export function Resume() {
  const url = profile.links.resume;
  const launch = useLaunch();
  const [zoom, setZoom] = useState(100);

  return (
    <div className="flex h-full flex-col">
      {/* Viewer toolbar */}
      <div className="flex h-11 shrink-0 items-center justify-between gap-2 border-b border-white/[.06] px-3">
        <span className="flex min-w-0 items-center gap-2 text-[13px] text-[var(--text)]">
          <FileText size={15} className="shrink-0 text-[#FF8BA0]" aria-hidden="true" />
          <span className="truncate">{url ? "Peter_Um_Resume.pdf" : "Resume"}</span>
        </span>
        {url && (
          <div className="flex items-center gap-1">
            <div className="hidden items-center gap-0.5 sm:flex" role="group" aria-label="Zoom">
              <IconBtn label="Zoom out" onClick={() => setZoom((z) => Math.max(50, z - 25))}>
                <Minus size={14} />
              </IconBtn>
              <span className="w-12 text-center text-[12px] tabular-nums text-[var(--text-dim)]" aria-live="polite">
                {zoom}%
              </span>
              <IconBtn label="Zoom in" onClick={() => setZoom((z) => Math.min(200, z + 25))}>
                <Plus size={14} />
              </IconBtn>
            </div>
            <a
              href={url}
              target="_blank"
              rel="noopener"
              className="inline-flex h-8 items-center gap-1.5 rounded-md px-2.5 text-[13px] text-[var(--text)] hover:bg-white/[.08] focus-visible:outline-2 focus-visible:outline-[var(--cyan)]"
            >
              <ExternalLink size={14} aria-hidden="true" /> <span className="max-sm:sr-only">Open in new tab</span>
            </a>
            <a
              href={url}
              download="Peter_Um_Resume.pdf"
              className="inline-flex h-8 items-center gap-1.5 rounded-md bg-[var(--cyan)] px-3 text-[13px] font-medium text-[#07080B] hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--cyan)]"
            >
              <Download size={14} aria-hidden="true" /> Download
            </a>
          </div>
        )}
      </div>

      <div className="min-h-0 flex-1 overflow-auto bg-[#060403]/70">
        {url ? (
          <div className="mx-auto h-full p-3 sm:p-5" style={{ width: `${zoom}%`, minWidth: "100%" }}>
            <object data={`${url}#view=FitH`} type="application/pdf" aria-label="Peter Um's resume" className="h-full min-h-[600px] w-full rounded-md bg-white shadow-2xl">
              <div className="grid h-full place-items-center p-8 text-center text-[14px] text-[var(--text)]">
                <p>
                  Your browser can&apos;t show PDFs inline.{" "}
                  <a href={url} className="text-[var(--cyan)] underline" target="_blank" rel="noopener">
                    Open the resume in a new tab
                  </a>
                  .
                </p>
              </div>
            </object>
          </div>
        ) : (
          <div className="grid min-h-full place-items-center p-6">
            {/* Placeholder page: looks like a document, says plainly it's on the way. */}
            <div className="w-full max-w-[460px]">
              <div aria-hidden="true" className="relative mx-auto aspect-[8.5/11] w-full max-w-[340px] overflow-hidden rounded-md bg-gradient-to-b from-[#1D1610] to-[#130E0A] p-8 shadow-[0_30px_80px_-30px_rgba(0,0,0,.9)] ring-1 ring-white/10">
                <div className="h-3.5 w-1/2 rounded bg-white/25" />
                <div className="mt-2 h-2 w-1/3 rounded bg-[var(--cyan)]/40" />
                {[0, 1, 2].map((b) => (
                  <div key={b} className="mt-7">
                    <div className="h-2 w-1/4 rounded bg-white/20" />
                    <div className="mt-3 space-y-1.5">
                      <div className="h-1.5 rounded bg-white/10" />
                      <div className="h-1.5 w-11/12 rounded bg-white/10" />
                      <div className="h-1.5 w-4/5 rounded bg-white/10" />
                    </div>
                  </div>
                ))}
                <div className="absolute inset-0 bg-gradient-to-t from-[#130E0A] via-transparent to-transparent" />
              </div>
              <div className="mt-6 text-center">
                <p className="font-display text-[17px] font-semibold text-white">Resume coming soon</p>
                <p className="mx-auto mt-1.5 max-w-[42ch] text-[13px] leading-relaxed text-[var(--text-dim)]">
                  The PDF isn&apos;t posted yet. In the meantime, the projects and About Me pages cover what I&apos;ve built and what I&apos;m studying.
                </p>
                <div className="mt-4 flex flex-wrap justify-center gap-2">
                  <Button variant="primary" onClick={() => launch("projects")}>
                    Explore projects
                  </Button>
                  <Button onClick={() => launch("about")}>Read About Me</Button>
                </div>
                {isDev && (
                  <div className="mx-auto mt-5 max-w-sm text-left">
                    <DevHint>put your PDF at /public/resume.pdf and set links.resume to &quot;/resume.pdf&quot; in profile.ts.</DevHint>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function IconBtn({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className="grid size-8 place-items-center rounded-md text-[var(--text)] hover:bg-white/[.08] focus-visible:outline-2 focus-visible:outline-[var(--cyan)]"
    >
      {children}
    </button>
  );
}
