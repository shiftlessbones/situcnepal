import React from "react";

import Link from "next/link";
import OrganizationLogo from "@/components/OrganizationLogo";
import PdfThumbnail from "@/components/PdfThumbnail";

function DocumentMark() {
  return (
    <div className="flex flex-col items-center gap-2" aria-hidden="true">
      <svg className="h-20 w-16 drop-shadow-sm" viewBox="0 0 80 96">
        <path d="M12 3h38l18 18v72H12V3Z" fill="#FFFFFF" stroke="#171717" strokeWidth="3" />
        <path d="M50 3v19h18" fill="#FFEE8C" stroke="#171717" strokeWidth="3" />
        <path
          d="M25 39h30M25 50h30M25 61h22"
          stroke="#90DEFF"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <rect x="21" y="70" width="38" height="14" fill="#DC143C" />
        <text x="40" y="80" textAnchor="middle" fill="#FFFFFF" fontSize="9" fontWeight="800">
          PDF
        </text>
      </svg>
    </div>
  );
}

export const BidhanCard = ({ document }) => {
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-xl border border-sky-100 bg-white shadow-sm transition duration-200 hover:-translate-y-1 hover:border-sky-300 hover:shadow-lg">
      {document.pdfUrl ? (
        <div className="relative">
          <PdfThumbnail pdfUrl={document.pdfUrl} title={document.nepaliTitle} />
          <div className="absolute left-5 top-5 rounded-xl bg-white/95 p-1 shadow-md">
            <OrganizationLogo
              logoUrl={document.logoUrl}
              organizationName={document.organizationName}
              shortName={document.shortName}
              className="h-12 w-12"
            />
          </div>
        </div>
      ) : (
        <div className="flex min-h-64 items-center justify-center bg-gradient-to-br from-sky-50 via-white to-amber-50 px-8 py-5">
          <OrganizationLogo
            logoUrl={document.logoUrl}
            organizationName={document.organizationName}
            shortName={document.shortName}
            className="h-20 w-20"
          />
          <div className="ml-8">
            <DocumentMark />
            <p className="mt-2 text-center text-xs font-semibold text-slate-600">
              PDF coming soon
            </p>
          </div>
        </div>
      )}

      <div className="flex flex-1 flex-col p-6">
        <div className="mb-4">
          <p className="mb-2 text-xs font-bold uppercase tracking-wider text-rose-700">
            {document.organizationName}
          </p>
          <h2 className="text-2xl font-bold leading-snug text-slate-900">
            {document.nepaliTitle}
          </h2>
          <p className="mt-1 text-sm font-semibold text-slate-600">{document.title}</p>
        </div>

        <p className="mb-6 flex-1 text-sm leading-6 text-slate-600">
          {document.description}
        </p>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
          <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-slate-700">
            {document.revision}
          </span>
          <Link
            href={`/About_us/bidhan/${document.id}`}
            aria-label={`View ${document.nepaliTitle} for ${document.organizationName}`}
            className="inline-flex items-center gap-2 rounded-md bg-rose-700 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-rose-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-700"
          >
            View document <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </article>
  );
};
