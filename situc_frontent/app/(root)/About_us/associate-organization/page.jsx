"use client";

import AssociateOrganizationCard from "@/components/AssociateOrganizationCard";
import { useWebsiteContent } from "@/components/WebsiteContentProvider";

export default function AssociateOrganizationsPage() {
  const { associateOrganizations = [] } = useWebsiteContent();

  return (
    <main className="min-h-[60vh] bg-slate-50 px-4 py-12 sm:px-6 lg:px-8">
      <section className="mx-auto max-w-7xl" aria-label="Associate organizations">
        <div className="mb-8">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-rose-700">
            Our network
          </p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Associate Organizations
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">
            Meet the organizations working together to represent and support
            workers across Nepal.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {associateOrganizations.map((organization) => (
            <AssociateOrganizationCard key={organization.id} organization={organization} />
          ))}
        </div>
      </section>
    </main>
  );
}
