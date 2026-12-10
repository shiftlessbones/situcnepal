import AdminSubmissionManager from "@/components/admin/AdminSubmissionManager";

export default async function AdminMembershipApplicationDetailPage({ params }) {
  const { id } = await params;
  return <AdminSubmissionManager submissionId={id} type="memberships" />;
}
