"use client";

import { useEffect, useRef, useState } from "react";
import { GlobalWorkerOptions, getDocument } from "pdfjs-dist";

GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url,
).toString();

export default function PdfThumbnail({ pdfUrl, title }) {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    let isCurrent = true;
    let loadingTask = getDocument({ url: pdfUrl });
    let renderTask;

    async function renderFirstPage() {
      try {
        let pdf;
        try {
          pdf = await loadingTask.promise;
        } catch (error) {
          if (error?.status !== 204) throw error;

          console.warn(
            "The PDF server returned an empty response; retrying the thumbnail without range requests.",
            error,
          );
          loadingTask = getDocument({ url: pdfUrl, disableRange: true });
          pdf = await loadingTask.promise;
        }

        if (!isCurrent) return;

        const page = await pdf.getPage(1);
        const canvas = canvasRef.current;
        const container = containerRef.current;
        if (!isCurrent || !canvas || !container) return;

        const baseViewport = page.getViewport({ scale: 1 });
        const scale = Math.min(
          Math.max((container.clientWidth - 24) / baseViewport.width, 0.1),
          1.25,
        );
        const viewport = page.getViewport({ scale });
        const outputScale = Math.min(window.devicePixelRatio || 1, 1.5);
        const context = canvas.getContext("2d");
        if (!context) {
          throw new Error("Could not create a canvas context for the PDF thumbnail.");
        }

        canvas.width = Math.floor(viewport.width * outputScale);
        canvas.height = Math.floor(viewport.height * outputScale);
        canvas.style.width = `${viewport.width}px`;
        canvas.style.height = `${viewport.height}px`;
        renderTask = page.render({
          canvasContext: context,
          viewport,
          transform:
            outputScale === 1
              ? null
              : [outputScale, 0, 0, outputScale, 0, 0],
        });
        await renderTask.promise;
        if (isCurrent) setStatus("ready");
      } catch (error) {
        if (!isCurrent || error?.name === "RenderingCancelledException") return;
        console.error(`Failed to render PDF thumbnail for "${title}".`, error);
        setStatus("error");
      }
    }

    void renderFirstPage();

    return () => {
      isCurrent = false;
      renderTask?.cancel();
      void loadingTask.destroy();
    };
  }, [pdfUrl, title]);

  return (
    <div
      ref={containerRef}
      role="img"
      aria-label={`${title} first page preview`}
      className="relative h-64 overflow-x-hidden overflow-y-auto bg-[#303034] p-3"
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="mx-auto block bg-white shadow-md"
      />
      {status !== "ready" && (
        <div className="absolute inset-0 flex items-center justify-center bg-slate-100/95 p-4 text-center text-sm text-slate-600">
          {status === "loading" ? "Loading PDF preview…" : "PDF preview unavailable"}
        </div>
      )}
    </div>
  );
}
