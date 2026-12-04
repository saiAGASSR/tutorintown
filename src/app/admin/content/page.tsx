import { requireAdminPage } from "@/lib/admin-page-guard";
import { AdminLayoutShell } from "@/components/admin/AdminLayoutShell";
import { ContentModerationClient } from "@/components/admin/ContentModerationClient";

export const dynamic = "force-dynamic";

export default async function AdminContentPage() {
  const session = await requireAdminPage();
  return (
    <AdminLayoutShell user={session}>
      <ContentModerationClient />
    </AdminLayoutShell>
  );
}
