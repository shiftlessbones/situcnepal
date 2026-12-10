"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Maximize,
  PanelLeft,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { GlobalWorkerOptions, getDocument } from "pdfjs-dist";

GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url,
).toString();

const zoomLevels = [50, 75, 100, 125, 150, 200, 300, 400];

function getScale(zoomMode, width, height, pageWidth, pageHeight) {
  const widthScale = Math.max((width - 48) / pageWidth, 0.1);

  if (zoomMode === "page-width") return Math.min(widthScale, 4);
  if (zoomMode === "page-fit") {
    const heightScale = Math.max((height - 48) / pageHeight, 0.1);
    return Math.min(widthScale, heightScale);
  }
  if (zoomMode === "actual") return 1;
  if (zoomMode === "auto") return Math.min(widthScale, 1.5);

  return Math.min(Number(zoomMode) / 100, 4);
}

function PdfPage({
  pdfDocument,
  pageNumber,
  scrollRootRef,
  pageRefs,
  containerWidth,
  containerHeight,
  zoomMode,
  onPageVisible,
}) {
  const pageElementRef = useRef(null);
  const canvasRef = useRef(null);
  const [page, setPage] = useState(null);
  const [isNearViewport, setIsNearViewport] = useState(false);
  const [isRendering, setIsRendering] = useState(false);
  const [pageError, setPageError] = useState("");

  useEffect(() => {
    const element = pageElementRef.current;
    const scrollRoot = scrollRootRef.current;
    if (!element || !scrollRoot) return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsNearViewport(entry.isIntersecting);
        if (entry.isIntersecting && entry.intersectionRatio >= 0.2) {
          onPageVisible(pageNumber);
        }
      },
      { root: scrollRoot, rootMargin: "400px 0px", threshold: [0, 0.2] },
    );
    observer.observe(element);

    return () => observer.disconnect();
  }, [onPageVisible, pageNumber, scrollRootRef]);

  useEffect(() => {
    if (!isNearViewport) return undefined;

    let isCurrent = true;
    pdfDocument
      .getPage(pageNumber)
      .then((loadedPage) => {
        if (isCurrent) setPage(loadedPage);
      })
      .catch((loadError) => {
        if (!isCurrent) return;
        console.error(`Failed to load PDF page ${pageNumber}.`, loadError);
        setPageError(`Page ${pageNumber} could not be loaded.`);
      });

    return () => {
      isCurrent = false;
    };
  }, [isNearViewport, pageNumber, pdfDocument]);

  const baseViewport = useMemo(
    () => page?.getViewport({ scale: 1 }) ?? null,
    [page],
  );
  const scale = baseViewport
    ? getScale(
        zoomMode,
        containerWidth,
        containerHeight,
        baseViewport.width,
        baseViewport.height,
      )
    : 1;
  const viewport = useMemo(
    () => page?.getViewport({ scale }) ?? null,
    [page, scale],
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!isNearViewport || !page || !viewport || !canvas) {
      if (!isNearViewport && canvas) {
        canvas.width = 0;
        canvas.height = 0;
      }
      return undefined;
    }

    let isCurrent = true;
    let renderTask;

    async function renderPage() {
      setIsRendering(true);
      setPageError("");

      try {
        const outputScale = Math.min(window.devicePixelRatio || 1, 1.5);
        const context = canvas.getContext("2d");
        if (!context) {
          throw new Error("Could not create a canvas context for the PDF page.");
        }

        canvas.width = Math.floor(viewport.width * outputScale);
        canvas.height = Math.floor(viewport.height * outputScale);
        renderTask = page.render({
          canvasContext: context,
          viewport,
          transform:
            outputScale === 1
              ? null
              : [outputScale, 0, 0, outputScale, 0, 0],
        });
        await renderTask.promise;
      } catch (renderError) {
        if (
          !isCurrent ||
          renderError?.name === "RenderingCancelledException"
        ) {
          return;
        }

        console.error(`Failed to render PDF page ${pageNumber}.`, renderError);
        setPageError(`Page ${pageNumber} could not be displayed.`);
      } finally {
        if (isCurrent) setIsRendering(false);
      }
    }

    void renderPage();

    return () => {
      isCurrent = false;
      renderTask?.cancel();
    };
  }, [isNearViewport, page, pageNumber, viewport]);

  const displayedWidth = viewport
    ? viewport.width
    : Math.max(containerWidth - 48, 320);

  return (
    <div
      ref={(element) => {
        pageElementRef.current = element;
        pageRefs.current[pageNumber - 1] = element;
      }}
      className="relative mx-auto my-5 flex min-h-[360px] shrink-0 items-center justify-center bg-white shadow-lg"
      data-page-number={pageNumber}
      style={{
        width: `${displayedWidth}px`,
        aspectRatio: baseViewport
          ? `${baseViewport.width} / ${baseViewport.height}`
          : "0.707",
      }}
    >
      <canvas
        ref={canvasRef}
        aria-label={`PDF page ${pageNumber}`}
        className="absolute inset-0 block"
        style={
          viewport
            ? {
                width: `${viewport.width}px`,
                height: `${viewport.height}px`,
                visibility: isNearViewport ? "visible" : "hidden",
              }
            : { visibility: "hidden" }
        }
      />
      {(isRendering || (!page && isNearViewport) || pageError) && (
        <p
          className="absolute inset-0 flex items-center justify-center bg-white/90 p-4 text-sm text-slate-600"
          role={pageError ? "alert" : undefined}
        >
          {pageError || `Loading page ${pageNumber}…`}
        </p>
      )}
    </div>
  );
}

export default function PdfViewer({ pdfUrl, title }) {
  const viewerRef = useRef(null);
  const scrollRootRef = useRef(null);
  const pageRefs = useRef([]);
  const [pdfDocument, setPdfDocument] = useState(null);
  const [pageCount, setPageCount] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageInput, setPageInput] = useState("1");
  const [containerSize, setContainerSize] = useState({ width: 0, height: 0 });
  const [zoomMode, setZoomMode] = useState("auto");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [actionError, setActionError] = useState("");

  useEffect(() => {
    let isCurrent = true;
    let loadingTask = getDocument({ url: pdfUrl });

    setPdfDocument(null);
    setPageCount(0);
    setCurrentPage(1);
    setPageInput("1");
    setLoadError("");
    setIsLoading(true);

    loadingTask.promise
      .catch((error) => {
        if (!isCurrent) return null;
        if (error?.status !== 204) throw error;

        console.warn(
          "The PDF server returned an empty response; retrying without range requests.",
          error,
        );
        loadingTask = getDocument({ url: pdfUrl, disableRange: true });
        return loadingTask.promise;
      })
      .then((pdf) => {
        if (!pdf) return;
        if (!isCurrent) {
          void pdf.destroy();
          return;
        }

        setPdfDocument(pdf);
        setPageCount(pdf.numPages);
        setIsLoading(false);
      })
      .catch((error) => {
        if (!isCurrent) return;
        console.error("Failed to load the PDF preview.", error);
        setLoadError("The PDF preview could not be loaded.");
        setIsLoading(false);
      });

    return () => {
      isCurrent = false;
      void loadingTask.destroy();
    };
  }, [pdfUrl]);

  useEffect(() => {
    const scrollRoot = scrollRootRef.current;
    if (!scrollRoot || !pdfDocument) return undefined;

    const updateSize = () => {
      setContainerSize({
        width: scrollRoot.clientWidth,
        height: scrollRoot.clientHeight,
      });
    };
    updateSize();

    const observer = new ResizeObserver(updateSize);
    observer.observe(scrollRoot);
    return () => observer.disconnect();
  }, [isFullscreen, isSidebarOpen, pdfDocument]);

  useEffect(() => {
    const updateFullscreen = () => {
      setIsFullscreen(document.fullscreenElement === viewerRef.current);
    };
    document.addEventListener("fullscreenchange", updateFullscreen);
    return () => document.removeEventListener("fullscreenchange", updateFullscreen);
  }, []);

  const handlePageVisible = useCallback((pageNumber) => {
    setCurrentPage(pageNumber);
    setPageInput(String(pageNumber));
  }, []);

  const goToPage = (requestedPage) => {
    const targetPage = Math.max(1, Math.min(pageCount, Number(requestedPage) || 1));
    setCurrentPage(targetPage);
    setPageInput(String(targetPage));
    pageRefs.current[targetPage - 1]?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  const changeZoom = (direction) => {
    if (["auto", "page-fit", "page-width", "actual"].includes(zoomMode)) {
      setZoomMode(direction > 0 ? "125" : "75");
      return;
    }

    const currentZoom = Number(zoomMode);
    const currentIndex = zoomLevels.indexOf(currentZoom);
    const fallbackIndex = zoomLevels.findIndex((level) => level >= currentZoom);
    const index = currentIndex >= 0 ? currentIndex : Math.max(fallbackIndex, 0);
    setZoomMode(
      String(zoomLevels[Math.max(0, Math.min(zoomLevels.length - 1, index + direction))]),
    );
  };

  const toggleFullscreen = async () => {
    setActionError("");
    try {
      if (document.fullscreenElement === viewerRef.current) {
        await document.exitFullscreen();
      } else if (viewerRef.current?.requestFullscreen) {
        await viewerRef.current.requestFullscreen();
      } else {
        throw new Error("Fullscreen mode is not supported by this browser.");
      }
    } catch (error) {
      console.error("Could not toggle PDF viewer fullscreen mode.", error);
      setActionError("Fullscreen mode is unavailable in this browser.");
    }
  };

  return (
    <div>
      <div className="mb-2 flex justify-end">
        <button
          type="button"
          onClick={toggleFullscreen}
          className="text-sm text-blue-700 underline underline-offset-2 hover:text-blue-900"
        >
          View Fullscreen
        </button>
      </div>

      <div
        ref={viewerRef}
        className={`overflow-hidden border border-slate-300 bg-[#2b2b2f] shadow-sm ${
          isFullscreen ? "flex h-screen flex-col" : "rounded-xl"
        }`}
      >
        {isLoading ? (
          <div className="flex min-h-[520px] items-center justify-center bg-slate-100 p-6 text-sm text-slate-600">
            Loading PDF preview…
          </div>
        ) : loadError || !pdfDocument ? (
          <div className="bg-slate-100 p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2" role="alert">
              <p className="text-sm text-slate-700">
                {loadError || "The PDF document is unavailable."} Showing the browser PDF viewer instead.
              </p>
              <a
                href={pdfUrl}
                target="_blank"
                rel="noreferrer"
                className="font-semibold text-rose-700 underline underline-offset-2"
              >
                Open PDF in a new tab
              </a>
            </div>
            <iframe
              className="h-[70vh] min-h-[360px] w-full rounded-lg border border-slate-200 bg-white sm:min-h-[520px]"
              src={`${pdfUrl}#page=1&view=FitH`}
              title={title}
              loading="eager"
            />
          </div>
        ) : (
          <>
            <div className="flex min-h-11 flex-wrap items-center gap-1 bg-[#3b3b3f] px-2 py-1 text-xs text-white">
              <button
                type="button"
                onClick={() => setIsSidebarOpen((open) => !open)}
                aria-label={isSidebarOpen ? "Hide page list" : "Show page list"}
                title={isSidebarOpen ? "Hide page list" : "Show page list"}
                className={`rounded p-2 hover:bg-[#55555a] ${isSidebarOpen ? "bg-[#55555a]" : ""}`}
              >
                <PanelLeft className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => goToPage(currentPage - 1)}
                disabled={currentPage <= 1}
                aria-label="Previous page"
                className="rounded p-2 hover:bg-[#55555a] disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <input
                type="number"
                min="1"
                max={pageCount}
                aria-label="Page number"
                value={pageInput}
                onChange={(event) => setPageInput(event.target.value)}
                onBlur={() => goToPage(pageInput)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") goToPage(pageInput);
                }}
                className="h-7 w-12 rounded-sm border border-slate-500 bg-[#242427] px-1 text-center text-white outline-none focus:border-sky-300"
              />
              <span className="whitespace-nowrap px-1">of {pageCount}</span>
              <button
                type="button"
                onClick={() => goToPage(currentPage + 1)}
                disabled={currentPage >= pageCount}
                aria-label="Next page"
                className="rounded p-2 hover:bg-[#55555a] disabled:opacity-40"
              >
                <ChevronRight className="h-4 w-4" />
              </button>

              <span className="mx-1 h-6 border-l border-slate-600" />
              <button
                type="button"
                onClick={() => changeZoom(-1)}
                aria-label="Zoom out"
                className="rounded p-2 hover:bg-[#55555a]"
              >
                <ZoomOut className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => changeZoom(1)}
                aria-label="Zoom in"
                className="rounded p-2 hover:bg-[#55555a]"
              >
                <ZoomIn className="h-4 w-4" />
              </button>
              <select
                aria-label="Zoom level"
                value={zoomMode}
                onChange={(event) => setZoomMode(event.target.value)}
                className="h-8 max-w-36 rounded-sm border-0 bg-[#505055] px-2 text-xs text-white outline-none"
              >
                <option value="auto">Automatic Zoom</option>
                <option value="page-fit">Page Fit</option>
                <option value="page-width">Page Width</option>
                <option value="actual">Actual Size</option>
                {zoomLevels.map((level) => (
                  <option key={level} value={String(level)}>
                    {level}%
                  </option>
                ))}
              </select>

              <div className="flex-1" />
              <button
                type="button"
                onClick={toggleFullscreen}
                aria-label={isFullscreen ? "Exit fullscreen" : "Fullscreen"}
                title={isFullscreen ? "Exit fullscreen" : "Fullscreen"}
                className="rounded p-2 hover:bg-[#55555a]"
              >
                <Maximize className="h-4 w-4" />
              </button>
              <a
                href={pdfUrl}
                download
                aria-label="Download PDF"
                title="Download PDF"
                className="rounded p-2 hover:bg-[#55555a]"
              >
                <Download className="h-4 w-4" />
              </a>
            </div>

            {actionError && (
              <p className="bg-rose-50 px-3 py-2 text-sm text-rose-800" role="alert">
                {actionError}
              </p>
            )}

            <div className={`flex min-h-0 ${isFullscreen ? "flex-1" : ""}`}>
              {isSidebarOpen && (
                <aside
                  className="w-20 shrink-0 overflow-y-auto border-r border-slate-600 bg-[#303034] p-2"
                  aria-label="PDF pages"
                >
                  {Array.from({ length: pageCount }, (_, index) => {
                    const number = index + 1;
                    return (
                      <button
                        key={number}
                        type="button"
                        onClick={() => goToPage(number)}
                        aria-label={`Go to page ${number}`}
                        aria-current={currentPage === number ? "page" : undefined}
                        className={`mb-2 flex h-16 w-full items-center justify-center rounded border text-sm ${
                          currentPage === number
                            ? "border-sky-300 bg-[#45454a] text-white"
                            : "border-slate-600 bg-[#242427] text-slate-300 hover:bg-[#45454a]"
                        }`}
                      >
                        {number}
                      </button>
                    );
                  })}
                </aside>
              )}

              <div
                ref={scrollRootRef}
                className={`min-w-0 flex-1 overflow-auto bg-[#303034] ${
                  isFullscreen ? "h-auto" : "h-[70vh] min-h-[520px]"
                }`}
              >
                {Array.from({ length: pageCount }, (_, index) => (
                  <PdfPage
                    key={index + 1}
                    pdfDocument={pdfDocument}
                    pageNumber={index + 1}
                    scrollRootRef={scrollRootRef}
                    pageRefs={pageRefs}
                    containerWidth={containerSize.width}
                    containerHeight={containerSize.height}
                    zoomMode={zoomMode}
                    onPageVisible={handlePageVisible}
                  />
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
