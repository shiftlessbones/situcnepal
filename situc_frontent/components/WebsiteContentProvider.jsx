"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";

const WebsiteContentContext = createContext(null);

export function WebsiteContentProvider({ children }) {
  const [content, setContent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function loadContent() {
      try {
        const response = await fetch("/api/content", {
          cache: "no-store",
          signal: controller.signal,
        });
        const result = await response.json();
        if (!response.ok) {
          throw new Error(
            typeof result.error === "string"
              ? result.error
              : "Unable to load website content.",
          );
        }
        setContent(result);
      } catch (requestError) {
        if (requestError.name !== "AbortError") {
          setError(requestError.message || "Unable to load website content.");
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    loadContent();
    return () => controller.abort();
  }, [revision]);

  const value = useMemo(
    () => ({ content, loading, error }),
    [content, loading, error],
  );

  return (
    <WebsiteContentContext.Provider value={value}>
      {loading ? (
        <main className="grid min-h-[50vh] place-items-center px-6 text-sm text-slate-600" aria-live="polite">
          Loading website content...
        </main>
      ) : error ? (
        <main className="grid min-h-[50vh] place-items-center px-6">
          <div className="max-w-lg rounded border border-rose-200 bg-rose-50 p-6 text-center text-sm text-rose-800" role="alert">
            <p>{error}</p>
            <button
              className="mt-4 rounded bg-rose-700 px-4 py-2 font-semibold text-white hover:bg-rose-800"
              onClick={() => {
                setError("");
                setLoading(true);
                setRevision((current) => current + 1);
              }}
              type="button"
            >
              Retry
            </button>
          </div>
        </main>
      ) : (
        children
      )}
    </WebsiteContentContext.Provider>
  );
}

export function useWebsiteContent() {
  const context = useContext(WebsiteContentContext);
  if (!context) {
    throw new Error("useWebsiteContent must be used within WebsiteContentProvider.");
  }
  return context.content || {};
}
