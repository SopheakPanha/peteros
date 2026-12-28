"use client";

import type { PDFDocumentProxy, PDFPageProxy, RenderTask } from "pdfjs-dist";
import { useEffect, useRef, useState } from "react";

/**
 * Draws the resume PDF inside the window. Every link in the PDF becomes a real
 * link that opens in a new tab, so visitors never lose the portfolio.
 * To update the resume, replace public/resume.pdf. Nothing here needs to change.
 */

type Hotspot = { url: string; left: number; top: number; width: number; height: number };

const loadPdfjs = async () => {
  const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
  pdfjs.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/legacy/build/pdf.worker.min.mjs", import.meta.url).toString();
  return pdfjs;
};

export function ResumePdf({ url, zoom }: { url: string; zoom: number }) {
  const [pages, setPages] = useState<PDFPageProxy[]>([]);
  const [failed, setFailed] = useState(false);
  const [fit, setFit] = useState(0);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;
    let doc: PDFDocumentProxy | undefined;
    (async () => {
      const pdfjs = await loadPdfjs();
      doc = await pdfjs.getDocument({ url }).promise;
      const list = await Promise.all(Array.from({ length: doc.numPages }, (_, i) => doc!.getPage(i + 1)));
      if (!cancelled) setPages(list);
    })().catch((err) => {
      console.error("Couldn't display the resume", err);
      if (!cancelled) setFailed(true);
    });
    return () => {
      cancelled = true;
      doc?.loadingTask.destroy();
    };
  }, [url]);

  // 100% zoom means "fit the window", up to a comfortable reading width.
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setFit(Math.min(Math.floor(entry.contentRect.width), 920)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <div ref={box} className="w-full">
      {failed ? (
        <p className="p-8 text-center text-[14px] text-[var(--text)]">
          The resume couldn&apos;t be shown here.{" "}
          <a href={url} className="text-[var(--cyan)] underline" target="_blank" rel="noopener">
            Open it in a new tab
          </a>
          .
        </p>
      ) : pages.length && fit ? (
        <div className="mx-auto flex w-max flex-col gap-4">
          {pages.map((p) => (
            <Page key={p.pageNumber} page={p} width={Math.round((fit * zoom) / 100)} />
          ))}
        </div>
      ) : (
        <div role="status" className="mx-auto aspect-[8.5/11] w-full max-w-[920px] rounded-sm bg-white/90">
          <span className="sr-only">Loading resume</span>
        </div>
      )}
    </div>
  );
}

function Page({ page, width }: { page: PDFPageProxy; width: number }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const text = useRef<HTMLDivElement>(null);
  const [links, setLinks] = useState<Hotspot[]>([]);
  const base = page.getViewport({ scale: 1 });
  const scale = width / base.width;
  const height = Math.round(base.height * scale);

  useEffect(() => {
    let cancelled = false;
    const vp = page.getViewport({ scale: 1 });
    page
      .getAnnotations()
      .then((annotations) => {
        if (cancelled) return;
        setLinks(
          annotations
            .filter((a) => a.subtype === "Link" && a.url)
            .map((a) => {
              const [x1, y1] = vp.convertToViewportPoint(a.rect[0], a.rect[1]);
              const [x2, y2] = vp.convertToViewportPoint(a.rect[2], a.rect[3]);
              return {
                url: a.url as string,
                left: (Math.min(x1, x2) / vp.width) * 100,
                top: (Math.min(y1, y2) / vp.height) * 100,
                width: (Math.abs(x2 - x1) / vp.width) * 100,
                height: (Math.abs(y2 - y1) / vp.height) * 100,
              };
            }),
        );
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [page]);

  useEffect(() => {
    let cancelled = false;
    let task: RenderTask | undefined;
    let layer: { cancel: () => void } | undefined;
    // A short wait keeps dragging the window edge smooth.
    const timer = setTimeout(async () => {
      try {
        const pdfjs = await loadPdfjs();
        const target = canvas.current;
        const textEl = text.current;
        if (cancelled || !target || !textEl) return;
        const viewport = page.getViewport({ scale });
        // Draw off screen first so zooming never flashes a blank page.
        const ratio = Math.min(Math.max(window.devicePixelRatio || 1, 1.5), 3);
        const buffer = document.createElement("canvas");
        buffer.width = Math.floor(viewport.width * ratio);
        buffer.height = Math.floor(viewport.height * ratio);
        task = page.render({ canvas: buffer, viewport, transform: [ratio, 0, 0, ratio, 0, 0] });
        await task.promise;
        if (cancelled) return;
        target.width = buffer.width;
        target.height = buffer.height;
        target.getContext("2d")?.drawImage(buffer, 0, 0);

        // Invisible real text on top, for selecting, copying and screen readers.
        textEl.replaceChildren();
        const tl = new pdfjs.TextLayer({ textContentSource: page.streamTextContent(), container: textEl, viewport });
        layer = tl;
        await tl.render();
      } catch (err) {
        if (!cancelled) console.error("Couldn't draw the resume page", err);
      }
    }, 80);
    return () => {
      cancelled = true;
      clearTimeout(timer);
      task?.cancel();
      layer?.cancel();
    };
  }, [page, scale]);

  return (
    <div className="relative overflow-hidden rounded-sm bg-white shadow-2xl" style={{ width, height }}>
      <canvas ref={canvas} aria-hidden="true" className="absolute inset-0 h-full w-full" />
      <div ref={text} className="pdf-text" style={{ ["--total-scale-factor" as string]: scale }} />
      {links.map((l) => {
        const mail = l.url.startsWith("mailto:");
        return (
          <a
            key={`${l.url}-${l.left}-${l.top}`}
            href={l.url}
            target={mail ? undefined : "_blank"}
            rel={mail ? undefined : "noopener noreferrer"}
            aria-label={mail ? `Email ${l.url.slice(7)}` : `${l.url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")} (opens in a new tab)`}
            title={l.url.replace(/^mailto:/, "")}
            className="absolute z-[2] rounded-[2px] hover:bg-[#2563EB]/15 focus-visible:outline-2 focus-visible:outline-[#2563EB]"
            style={{ left: `${l.left}%`, top: `${l.top}%`, width: `${l.width}%`, height: `${l.height}%` }}
          />
        );
      })}
    </div>
  );
}
