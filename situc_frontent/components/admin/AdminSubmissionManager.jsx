"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { adminApi, getAdminCsrfToken } from "@/components/admin/adminApi";
import AdminNavigation from "@/components/admin/AdminNavigation";

const submissionTypes = {
  contacts: {
    title: "Contact messages",
    endpoint: "/api/admin/submissions/contact-messages",
    recordName: (item) => item.name,
    recordType: (item) => item.subject,
  },
  memberships: {
    title: "Membership applications",
    endpoint: "/api/admin/submissions/membership-applications",
    recordName: (item) => item.full_name,
    recordType: (item) => item.membership_type,
  },
};

function formatDate(value) {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

function SubmissionDetails({ item, type }) {
  const isContact = type === "contacts";
  const fields = isContact
    ? [
        ["Name", item.name],
        ["Email", item.email],
        ["Subject", item.subject],
      ]
    : [
        ["Full name", item.full_name],
        ["Email", item.email],
        ["Phone", item.phone],
        ["Organization", item.organization],
        ["Membership type", item.membership_type],
      ];

  return (
    <>
      <dl className="grid gap-4 border-b border-slate-200 pb-5 sm:grid-cols-2">
        {fields.map(([label, value]) => (
          <div key={label}>
            <dt className="text-xs font-bold uppercase tracking-wide text-slate-500">{label}</dt>
            <dd className="mt-1 break-words text-sm text-slate-900">
              {label === "Email" ? (
                <a className="hover:text-rose-700 hover:underline" href={`mailto:${value}`}>
                  {value}
                </a>
              ) : (
                value || "—"
              )}
            </dd>
          </div>
        ))}
      </dl>
      <section className="pt-5">
        <h2 className="text-xs font-bold uppercase tracking-wide text-slate-500">
          {isContact ? "Message" : "Application message"}
        </h2>
        <p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-slate-800">
          {item.message || "No additional message provided."}
        </p>
      </section>
    </>
  );
}

export default function AdminSubmissionManager({ type, submissionId }) {
  const router = useRouter();
  const configuration = submissionTypes[type];
  const isDetail = submissionId !== undefined;
  const listUrl = `/admin/submissions/${type === "contacts" ? "contact-messages" : "membership-applications"}`;
  const [records, setRecords] = useState([]);
  const [record, setRecord] = useState(null);
  const [count, setCount] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [totalPages, setTotalPages] = useState(1);
  const [canDelete, setCanDelete] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState("");
  const [notFound, setNotFound] = useState(false);
  const [status, setStatus] = useState("");

  useEffect(() => {
    let active = true;

    async function loadSubmissions() {
      setIsLoading(true);
      setError("");
      setNotFound(false);
      try {
        await adminApi("/api/admin/session");
        const url = isDetail
          ? `${configuration.endpoint}/${encodeURIComponent(submissionId)}`
          : `${configuration.endpoint}?page=${page}`;
        const result = await adminApi(url);
        if (active) {
          if (isDetail) {
            setRecord(result.item);
            setCanDelete(result.can_delete);
          } else {
            setRecords(result.items);
            setCount(result.count);
            setPageSize(result.page_size);
            setTotalPages(result.total_pages);
            setCanDelete(result.can_delete);
          }
        }
      } catch (requestError) {
        if (requestError.status === 401) {
          router.replace("/admin/login");
        } else if (active && requestError.status === 404 && isDetail) {
          setNotFound(true);
        } else if (active) {
          setError(requestError.message || `Unable to load ${configuration.title.toLowerCase()}.`);
        }
      } finally {
        if (active) setIsLoading(false);
      }
    }

    loadSubmissions();
    return () => {
      active = false;
    };
  }, [configuration.endpoint, configuration.title, isDetail, page, router, submissionId]);

  const handleDelete = async (item) => {
    const recordName = type === "contacts" ? "contact message" : "membership application";
    if (!window.confirm(`Permanently delete this ${recordName}? This cannot be undone.`)) return;

    setDeletingId(item.id);
    setError("");
    setStatus("");
    try {
      const csrfToken = await getAdminCsrfToken();
      await adminApi(
        `${configuration.endpoint}/${encodeURIComponent(item.id)}`,
        {
          method: "DELETE",
          headers: { "X-CSRFToken": csrfToken },
        },
      );
      if (isDetail) {
        router.replace(listUrl);
        return;
      }

      const nextCount = Math.max(0, count - 1);
      const remainingRecords = records.filter((submission) => submission.id !== item.id);
      setCount(nextCount);
      setTotalPages(Math.max(1, Math.ceil(nextCount / pageSize)));
      if (!remainingRecords.length && page > 1) {
        setPage((current) => current - 1);
      } else {
        setRecords(remainingRecords);
      }
      setStatus("Submission deleted.");
    } catch (requestError) {
      setError(requestError.message || `Unable to delete this ${recordName}.`);
    } finally {
      setDeletingId(null);
    }
  };

  if (isLoading) {
    return (
      <main className="grid min-h-screen place-items-center bg-slate-50 px-6 text-sm text-slate-600">
        Loading {configuration.title.toLowerCase()}...
      </main>
    );
  }

  const backUrl = isDetail ? listUrl : "/admin/submissions";

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="submission-no-print">
        <AdminNavigation />
      </div>
      <main className="submission-print-main mx-auto max-w-5xl px-5 py-9 sm:px-8">
        <div className="submission-no-print mb-6">
          <Link className="text-sm font-semibold text-rose-700 hover:underline" href={backUrl}>
            ← {isDetail ? `Back to ${configuration.title.toLowerCase()}` : "All submissions"}
          </Link>
        </div>

        {error ? (
          <div className="rounded border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800" role="alert">
            {error}
          </div>
        ) : notFound ? (
          <div className="rounded border border-slate-200 bg-white p-6 text-sm text-slate-700">
            This submission could not be found.
          </div>
        ) : isDetail && record ? (
          <>
            <header className="mb-6">
              <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-rose-700">
                SITUC submission
              </p>
              <h1 className="mt-2 text-3xl font-black tracking-tight text-slate-900">
                {configuration.title.slice(0, -1)} details
              </h1>
              <time className="mt-2 block text-sm text-slate-500" dateTime={record.created_at}>
                Received {formatDate(record.created_at)}
              </time>
            </header>
            <article className="submission-print-card rounded border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
              <SubmissionDetails item={record} type={type} />
            </article>
            <div className="submission-no-print mt-6 flex flex-wrap gap-3">
              <button
                className="rounded bg-rose-700 px-5 py-3 text-sm font-bold text-white hover:bg-rose-800"
                onClick={() => window.print()}
                type="button"
              >
                Print / Save as PDF
              </button>
              {canDelete ? (
                <button
                  className="rounded border border-rose-300 px-5 py-3 text-sm font-bold text-rose-700 hover:bg-rose-50 disabled:opacity-50"
                  disabled={deletingId !== null}
                  onClick={() => handleDelete(record)}
                  type="button"
                >
                  {deletingId === record.id ? "Deleting..." : "Delete submission"}
                </button>
              ) : null}
            </div>
          </>
        ) : (
          <>
            <header className="mb-7">
              <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-rose-700">
                SITUC submissions
              </p>
              <h1 className="mt-2 text-3xl font-black tracking-tight text-slate-900">
                {configuration.title}
              </h1>
              <p className="mt-2 text-sm text-slate-600">
                {count} {count === 1 ? "submission" : "submissions"} · Page {page} of {totalPages}
              </p>
            </header>

              {status ? (
                <p className="mb-4 text-sm font-semibold text-emerald-700" role="status">{status}</p>
              ) : null}
            {records.length ? (
              <div className="space-y-4">
                {records.map((item) => (
                  <article
                    className="rounded border border-slate-200 bg-white p-5 shadow-sm"
                    key={item.id}
                  >
                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                      <div>
                        <h2 className="font-bold text-slate-900">
                          {configuration.recordName(item)}
                        </h2>
                        <p className="mt-1 text-sm font-medium text-rose-700">
                          {configuration.recordType(item)}
                        </p>
                        <p className="mt-1 break-words text-sm text-slate-600">
                          <a className="hover:text-rose-700 hover:underline" href={`mailto:${item.email}`}>
                            {item.email}
                          </a>
                          {type === "memberships" && item.phone ? ` · ${item.phone}` : ""}
                          {type === "memberships" && item.organization ? ` · ${item.organization}` : ""}
                        </p>
                      </div>
                      <time className="shrink-0 text-xs text-slate-500" dateTime={item.created_at}>
                        {formatDate(item.created_at)}
                      </time>
                    </div>
                    <p className="mt-4 whitespace-pre-wrap border-t border-slate-100 pt-4 text-sm leading-6 text-slate-700">
                      {item.message || "No additional message provided."}
                    </p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      <Link
                        className="inline-flex rounded border border-rose-700 px-4 py-2 text-sm font-bold text-rose-700 hover:bg-rose-50"
                        href={`${listUrl}/${item.id}`}
                      >
                        View details / PDF
                      </Link>
                      {canDelete ? (
                        <button
                          className="rounded border border-rose-300 px-4 py-2 text-sm font-bold text-rose-700 hover:bg-rose-50 disabled:opacity-50"
                          disabled={deletingId !== null}
                          onClick={() => handleDelete(item)}
                          type="button"
                        >
                          {deletingId === item.id ? "Deleting..." : "Delete"}
                        </button>
                      ) : null}
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="rounded border border-dashed border-slate-300 bg-white px-6 py-12 text-center text-sm text-slate-500">
                No {configuration.title.toLowerCase()} yet.
              </div>
            )}

            {totalPages > 1 ? (
              <nav className="submission-no-print mt-6 flex items-center justify-between" aria-label="Submission pages">
                <button
                  className="rounded border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 disabled:opacity-50"
                  disabled={page <= 1}
                  onClick={() => setPage((current) => current - 1)}
                  type="button"
                >
                  Previous
                </button>
                <span className="text-sm text-slate-600">Page {page} of {totalPages}</span>
                <button
                  className="rounded border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 disabled:opacity-50"
                  disabled={page >= totalPages}
                  onClick={() => setPage((current) => current + 1)}
                  type="button"
                >
                  Next
                </button>
              </nav>
            ) : null}
          </>
        )}
      </main>
      <style jsx global>{`
        @media print {
          body {
            background: #fff !important;
          }
          .submission-no-print {
            display: none !important;
          }
          .submission-print-main {
            max-width: none !important;
            padding: 0 !important;
          }
          .submission-print-card {
            border: 0 !important;
            box-shadow: none !important;
            padding: 0 !important;
          }
        }
      `}</style>
    </div>
  );
}
