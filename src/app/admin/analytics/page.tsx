import { requireAdminPage } from "@/lib/admin-page-guard";
import { AdminLayoutShell } from "@/components/admin/AdminLayoutShell";
import { AnalyticsDashboardClient } from "@/components/admin/AnalyticsDashboardClient";

export const dynamic = "force-dynamic";

export default async function AdminAnalyticsPage() {
  const session = await requireAdminPage();
  return (
    <AdminLayoutShell user={session}>
      <AnalyticsDashboardClient />
    </AdminLayoutShell>
  );
}
