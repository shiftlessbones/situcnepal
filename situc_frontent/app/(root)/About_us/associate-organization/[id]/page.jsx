"use client";

import AssociateOrganizationCard from "@/components/AssociateOrganizationCard";
import { useParams } from "next/navigation";
import { useWebsiteContent } from "@/components/WebsiteContentProvider";

export default function AssociateOrganizationDetailPage() {
  const { id } = useParams();
  const { associateOrganizations = [] } = useWebsiteContent();
  const organization = associateOrganizations.find(
    (item) => String(item.id) === String(id),
  );

  if (!organization) {
    return (
      <main className="flex min-h-[60vh] items-center justify-center bg-slate-50 px-4 py-12">
        <p className="rounded-lg border border-slate-200 bg-white p-6 text-slate-700 shadow-sm">
          Associate organization not found.
        </p>
      </main>
    );
  }

  return (
    <main className="min-h-[60vh] bg-slate-50 px-4 py-12 sm:px-6 lg:px-8">
      <section className="mx-auto max-w-xl">
        <AssociateOrganizationCard organization={organization} />
      </section>
    </main>
  );
}
