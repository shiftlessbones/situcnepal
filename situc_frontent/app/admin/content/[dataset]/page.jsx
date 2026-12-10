"use client";

import { useParams } from "next/navigation";
import AdminContentManager from "@/components/admin/AdminContentManager";
import AdminNavigation from "@/components/admin/AdminNavigation";
import HomepageHeroEditor from "@/components/admin/HomepageHeroEditor";

export default function AdminContentDatasetPage() {
  const { dataset } = useParams();

  return (
    <>
      <AdminNavigation />
      {dataset === "homepage-hero" ? (
        <HomepageHeroEditor />
      ) : (
        <main className="min-h-screen bg-slate-50 px-5 py-8">
          <div className="mx-auto max-w-7xl">
            <AdminContentManager datasetSlug={dataset} key={dataset} />
          </div>
        </main>
      )}
    </>
  );
}
