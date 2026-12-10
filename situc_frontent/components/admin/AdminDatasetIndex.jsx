"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { adminApi } from "@/components/admin/adminApi";

function displayName(name) {
  return name
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/^./, (first) => first.toUpperCase());
}

export default function AdminDatasetIndex({ onError }) {
  const router = useRouter();
  const [datasets, setDatasets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const result = await adminApi("/api/admin/content");
        if (active) setDatasets(result.datasets);
      } catch (requestError) {
        if (requestError.status === 401) {
          router.replace("/admin/login");
        } else if (active) {
          const message = requestError.message || "Unable to load content pages.";
          setError(message);
          onError?.(message);
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [onError, router]);

  if (loading) {
    return <p className="py-12 text-center text-sm text-slate-500">Loading content pages...</p>;
  }

  return (
    <section>
      <div className="mb-5">
        <h2 className="text-xl font-extrabold text-slate-900">Manage a content page</h2>
        <p className="mt-1 text-sm text-slate-600">
          Open a dataset to review posted content, edit records, delete permitted collection records, upload photos, or import JSON.
        </p>
      </div>
      {error ? (
        <p className="mb-5 rounded border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800" role="alert">
          {error}
        </p>
      ) : null}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {datasets.map((dataset) => (
          <Link
            className="rounded border border-slate-200 bg-white p-5 shadow-sm transition hover:border-rose-400 hover:shadow-md"
            href={`/admin/content/${dataset.slug}`}
            key={dataset.slug}
          >
            <div className="flex items-start justify-between gap-3">
              <h3 className="font-bold text-slate-900">{displayName(dataset.name)}</h3>
              <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-600">
                {dataset.records.length} {dataset.records.length === 1 ? "record" : "records"}
              </span>
            </div>
            <p className="mt-3 text-xs font-semibold text-rose-700">
              {dataset.permissions.view ? "View / manage records" : "View permission required"}
            </p>
          </Link>
        ))}
      </div>
    </section>
  );
}
