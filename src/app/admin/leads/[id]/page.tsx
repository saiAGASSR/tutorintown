import { requireAdminPage } from "@/lib/admin-page-guard";
import { AdminLayoutShell } from "@/components/admin/AdminLayoutShell";
import { LeadDetailClient } from "@/components/admin/LeadDetailClient";

export const dynamic = "force-dynamic";

export default async function AdminLeadDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await requireAdminPage();
  const { id } = await params;

  return (
    <AdminLayoutShell user={session}>
      <LeadDetailClient leadId={id} />
    </AdminLayoutShell>
  );
}
