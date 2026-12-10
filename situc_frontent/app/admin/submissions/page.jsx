import Link from "next/link";
import AdminNavigation from "@/components/admin/AdminNavigation";

const submissionPages = [
  {
    href: "/admin/submissions/contact-messages",
    title: "Contact messages",
    description: "Review messages sent through the public contact form.",
  },
  {
    href: "/admin/submissions/membership-applications",
    title: "Membership applications",
    description: "Review membership requests and applicant contact details.",
  },
];

export default function AdminSubmissionsPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <AdminNavigation />
      <main className="mx-auto max-w-7xl px-5 py-9 sm:px-8">
        <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-rose-700">
          SITUC workspace
        </p>
        <h1 className="mt-2 text-3xl font-black tracking-tight text-slate-900">Submissions</h1>
        <p className="mt-2 text-sm text-slate-600">
          Choose a submission type to review records and print an individual copy as a PDF.
        </p>
        <div className="mt-7 grid gap-4 sm:grid-cols-2">
          {submissionPages.map((submission) => (
            <Link
              className="rounded border border-slate-200 bg-white p-6 shadow-sm transition hover:border-rose-400 hover:shadow-md"
              href={submission.href}
              key={submission.href}
            >
              <h2 className="text-lg font-bold text-slate-900">{submission.title}</h2>
              <p className="mt-2 text-sm leading-6 text-slate-600">{submission.description}</p>
              <span className="mt-5 inline-block text-sm font-bold text-rose-700">Open submissions →</span>
            </Link>
          ))}
        </div>
      </main>
    </div>
  );
}
