import AdminSubmissionManager from "@/components/admin/AdminSubmissionManager";

export default async function AdminContactMessageDetailPage({ params }) {
  const { id } = await params;
  return <AdminSubmissionManager submissionId={id} type="contacts" />;
}
