"use client";

import { useParams } from "next/navigation";
import { useWebsiteContent } from "@/components/WebsiteContentProvider";
import PdfViewer from "@/components/PdfViewer";
import OrganizationLogo from "@/components/OrganizationLogo";

export default function BidhanDetailPage() {
  const { id } = useParams();
  const { bidhanDocuments = [] } = useWebsiteContent();
  const document = bidhanDocuments.find(
    (item) => String(item.id) === String(id),
  );

  if (!document) {
    return (
      <main className="flex min-h-[60vh] items-center justify-center bg-slate-50 px-4 py-12">
        <p className="rounded-lg border border-slate-200 bg-white p-6 text-slate-700 shadow-sm">
          विधान document not found.
        </p>
      </main>
    );
  }

  return (
    <main className="min-h-[60vh] bg-slate-50 px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <header className="mb-6 flex flex-col gap-4 rounded-xl border border-sky-100 bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <OrganizationLogo
              logoUrl={document.logoUrl}
              organizationName={document.organizationName}
              shortName={document.shortName}
              className="h-16 w-16 sm:h-20 sm:w-20"
            />
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-rose-700">
                {document.organizationName}
              </p>
              <h1 className="mt-2 text-3xl font-extrabold text-slate-900">
                {document.nepaliTitle}
              </h1>
              <p className="mt-1 text-sm text-slate-600">
                {document.title} · {document.revision}
              </p>
            </div>
          </div>

          {document.pdfUrl && (
            <a
              href={document.pdfUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex w-fit items-center rounded-md bg-rose-700 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-rose-800"
            >
              Open PDF
            </a>
          )}
        </header>

        <section aria-label={`${document.nepaliTitle} PDF document`}>
          <h2 className="mb-3 text-sm font-bold uppercase tracking-wider text-slate-700">
            PDF preview
          </h2>
          {document.pdfUrl ? (
            <PdfViewer
              pdfUrl={document.pdfUrl}
              title={`${document.nepaliTitle} — ${document.organizationName}`}
            />
          ) : (
            <div className="flex min-h-[360px] items-center justify-center rounded-xl border border-slate-200 bg-white p-6 text-center shadow-sm sm:min-h-[520px]">
              <div className="max-w-md">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-amber-100 text-2xl font-black text-rose-700">
                PDF
              </div>
              <h2 className="text-lg font-bold text-slate-900">
                Document coming soon
              </h2>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                The PDF for this organization has not been added yet.
              </p>
              </div>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}