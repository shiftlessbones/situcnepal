"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { adminApi, getAdminCsrfToken } from "@/components/admin/adminApi";

export default function HomepageHeroEditor() {
  const router = useRouter();
  const [hero, setHero] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        await adminApi("/api/admin/session");
        const content = await adminApi("/api/admin/content/homepage-hero");
        if (active) setHero(content.records[0]);
      } catch (requestError) {
        if (requestError.status === 401) {
          router.replace("/admin/login");
        } else if (active) {
          setError(requestError.message || "Unable to load homepage hero content.");
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [router]);

  const handleUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setError("");
    setStatus("");
    setSaving(true);
    try {
      const csrfToken = await getAdminCsrfToken();
      const body = new FormData();
      body.append("file", file);
      const asset = await adminApi("/api/admin/uploads", {
        method: "POST",
        headers: { "X-CSRFToken": csrfToken },
        body,
      });
      setHero((current) => ({ ...current, imageUrl: asset.url }));
      setStatus("Photo uploaded. Save changes to publish it on the homepage.");
    } catch (requestError) {
      setError(requestError.message || "Unable to upload this photo.");
    } finally {
      setSaving(false);
      event.target.value = "";
    }
  };

  const handleSave = async (event) => {
    event.preventDefault();
    setError("");
    setStatus("");
    setSaving(true);
    try {
      const csrfToken = await getAdminCsrfToken();
      const saved = await adminApi("/api/admin/content/homepage-hero", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "X-CSRFToken": csrfToken,
        },
        body: JSON.stringify(hero),
      });
      setHero(saved);
      setStatus("Homepage hero updated.");
    } catch (requestError) {
      setError(requestError.message || "Unable to save homepage hero content.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <main className="grid min-h-screen place-items-center text-sm text-slate-600">Loading homepage settings...</main>;
  }

  if (!hero) {
    return (
      <main className="mx-auto max-w-3xl px-5 py-16">
        <p className="rounded border border-rose-200 bg-rose-50 p-5 text-sm text-rose-800" role="alert">
          {error || "Homepage hero content is unavailable."}
        </p>
        <Link className="mt-5 inline-block text-sm font-bold text-rose-700 hover:underline" href="/admin/content">
          Back to content pages
        </Link>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <section className="mx-auto max-w-5xl px-5 py-8">
        <h1 className="mb-2 text-3xl font-black text-slate-900">Homepage hero photo</h1>
        <p className="mb-6 max-w-3xl text-sm leading-6 text-slate-600">
          Upload and preview the background photo shown behind the welcome text on the homepage.
          Photos are stored by Django; save your changes to publish them.
        </p>

        {error ? (
          <p className="mb-5 rounded border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800" role="alert">
            {error}
          </p>
        ) : null}

        <form className="space-y-6 rounded border border-slate-200 bg-white p-5 shadow-sm sm:p-8" onSubmit={handleSave}>
          <div className="relative aspect-[16/5] overflow-hidden rounded bg-gradient-to-r from-slate-900 to-rose-800">
            {hero.imageUrl ? (
              <Image
                alt={hero.imageAlt || ""}
                className="object-cover"
                fill
                sizes="(max-width: 1024px) 100vw, 960px"
                src={hero.imageUrl}
                unoptimized
              />
            ) : (
              <div className="absolute inset-0 grid place-items-center px-6 text-center text-sm font-semibold text-white/80">
                No photo selected — the homepage will use its gradient background.
              </div>
            )}
            <div className="absolute inset-0 bg-slate-950/35" />
            <div className="absolute inset-0 flex flex-col items-start justify-center px-6 sm:px-10">
              <span className="bg-rose-700 px-4 py-2 text-2xl font-black text-white">
                {hero.title || "WELCOME"}
              </span>
              <span className="mt-1 max-w-full truncate bg-sky-200 px-3 py-1.5 text-xs font-semibold text-slate-900 sm:text-sm">
                {hero.subtitle}
              </span>
            </div>
          </div>

          <label className="block text-sm font-semibold text-slate-700">
            Homepage photo
            <input
              accept="image/png,image/jpeg,image/webp"
              className="mt-2 block w-full rounded border border-slate-300 px-3 py-2 text-sm"
              disabled={saving}
              onChange={handleUpload}
              type="file"
            />
            <span className="mt-1 block text-xs font-normal text-slate-500">
              PNG, JPEG, or WebP; maximum 10 MB.
            </span>
          </label>

          {hero.imageUrl ? (
            <div className="flex flex-wrap items-center gap-3">
              <p className="max-w-full break-all text-xs text-slate-500">{hero.imageUrl}</p>
              <button
                className="text-xs font-bold text-rose-700 hover:underline"
                onClick={() => setHero((current) => ({ ...current, imageUrl: "" }))}
                type="button"
              >
                Remove photo
              </button>
            </div>
          ) : null}

          <div className="grid gap-5 sm:grid-cols-2">
            <label className="block text-sm font-semibold text-slate-700">
              Welcome heading
              <input
                className="mt-2 w-full rounded border border-slate-300 px-3 py-2 font-normal"
                maxLength={100}
                onChange={(event) => setHero((current) => ({ ...current, title: event.target.value }))}
                required
                value={hero.title}
              />
            </label>
            <label className="block text-sm font-semibold text-slate-700">
              Photo description (alt text)
              <input
                className="mt-2 w-full rounded border border-slate-300 px-3 py-2 font-normal"
                maxLength={255}
                onChange={(event) => setHero((current) => ({ ...current, imageAlt: event.target.value }))}
                value={hero.imageAlt || ""}
              />
            </label>
          </div>

          <label className="block text-sm font-semibold text-slate-700">
            Welcome subtitle
            <textarea
              className="mt-2 min-h-24 w-full rounded border border-slate-300 px-3 py-2 font-normal"
              maxLength={255}
              onChange={(event) => setHero((current) => ({ ...current, subtitle: event.target.value }))}
              required
              value={hero.subtitle}
            />
          </label>

          {status ? <p className="text-sm font-semibold text-emerald-700" role="status">{status}</p> : null}
          <button
            className="rounded bg-rose-700 px-5 py-3 text-sm font-bold text-white hover:bg-rose-800 disabled:opacity-50"
            disabled={saving}
            type="submit"
          >
            {saving ? "Saving..." : "Save homepage hero"}
          </button>
        </form>
      </section>
    </main>
  );
}
