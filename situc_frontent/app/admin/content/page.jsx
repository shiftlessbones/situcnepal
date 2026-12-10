import AdminDatasetIndex from "@/components/admin/AdminDatasetIndex";
import AdminNavigation from "@/components/admin/AdminNavigation";

export default function AdminContentIndexPage() {
  return (
    <>
      <AdminNavigation />
      <main className="min-h-screen bg-slate-50 px-5 py-8">
        <div className="mx-auto max-w-7xl">
          <h1 className="mb-8 text-3xl font-black text-slate-900">Website content</h1>
          <AdminDatasetIndex />
        </div>
      </main>
    </>
  );
}
