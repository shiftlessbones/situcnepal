"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { adminApi } from "@/components/admin/adminApi";
import AdminDatasetIndex from "@/components/admin/AdminDatasetIndex";
import AdminNavigation from "@/components/admin/AdminNavigation";

export default function AdminPage() {
  const router = useRouter();
  const [data, setData] = useState(null);
  const [activeSection, setActiveSection] = useState("content");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function loadPanel() {
      try {
        await adminApi("/api/admin/session");
        const submissions = await adminApi("/api/admin/submissions");
        if (isMounted) {
          setData(submissions);
        }
      } catch (requestError) {
        if (requestError.status === 401) {
          router.replace("/admin/login");
        } else if (isMounted) {
          setError(requestError.message || "Unable to load the administration panel.");
        }
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    loadPanel();
    return () => {
      isMounted = false;
    };
  }, [router]);

  if (isLoading) {
    return (
      <main className="grid min-h-screen place-items-center bg-slate-50 px-6 text-sm text-slate-600">
        Loading your SITUC admin panel...
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <AdminNavigation />

      <section className="mx-auto max-w-7xl px-5 py-9 sm:px-8">
        <div className="mb-8">
          <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-rose-700">
            SITUC workspace
          </p>
          <h1 className="mt-2 text-3xl font-black tracking-tight text-slate-900">
            Administration
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Manage website content, upload media, and review visitor submissions.
          </p>
        </div>

        {error ? (
          <div className="mb-6 rounded border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800" role="alert">
            {error}
          </div>
        ) : null}

        <div className="mb-6 flex flex-wrap gap-3 border-b border-slate-200">
          {[
            ["content", "Website content"],
            ["submissions", "Submissions"],
          ].map(([section, label]) => (
            <button
              aria-current={activeSection === section ? "page" : undefined}
              className={`border-b-2 px-3 py-3 text-sm font-bold ${
                activeSection === section
                  ? "border-rose-700 text-rose-700"
                  : "border-transparent text-slate-500 hover:text-slate-900"
              }`}
              key={section}
              onClick={() => setActiveSection(section)}
              type="button"
            >
              {label}
            </button>
          ))}
        </div>

        {activeSection === "content" ? (
          <AdminDatasetIndex onError={setError} />
        ) : data ? (
          <>
            <div className="mb-8 grid gap-4 sm:grid-cols-2">
              {[
                {
                  key: "contacts",
                  title: "Contact messages",
                  count: data.counts.contact_messages,
                  permission: data.permissions.contact_messages,
                  href: "/admin/submissions/contact-messages",
                },
                {
                  key: "memberships",
                  title: "Membership applications",
                  count: data.counts.membership_applications,
                  permission: data.permissions.membership_applications,
                  href: "/admin/submissions/membership-applications",
                },
              ].map((card) => (
                <Link
                  href={card.href}
                  key={card.key}
                  className="rounded border border-slate-200 bg-white p-5 shadow-sm transition-colors hover:border-rose-400"
                >
                  <span className="block text-sm font-semibold text-slate-600">{card.title}</span>
                  <span className="mt-3 block text-3xl font-black text-slate-900">
                    {card.permission ? card.count : "—"}
                  </span>
                  <span className="mt-1 block text-xs text-slate-500">
                    {card.permission ? "total submissions" : "view permission required"}
                  </span>
                </Link>
              ))}
            </div>
            <p className="text-sm text-slate-600">
              Open either page to review full submission details and print an individual record as a PDF.
            </p>
          </>
        ) : null}
      </section>
    </main>
  );
}
