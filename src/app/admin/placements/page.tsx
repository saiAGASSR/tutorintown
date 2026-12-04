import { requireAdminPage } from "@/lib/admin-page-guard";
import { AdminLayoutShell } from "@/components/admin/AdminLayoutShell";
import { PlacementsClient } from "@/components/admin/PlacementsClient";

export const dynamic = "force-dynamic";

export default async function AdminPlacementsPage() {
  const session = await requireAdminPage();
  return (
    <AdminLayoutShell user={session}>
      <PlacementsClient />
    </AdminLayoutShell>
  );
}
