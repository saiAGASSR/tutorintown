import { Suspense } from "react";
import { requireAdminPage } from "@/lib/admin-page-guard";
import { AdminLayoutShell } from "@/components/admin/AdminLayoutShell";
import { LeadsBoardClient } from "@/components/admin/LeadsBoardClient";

export const dynamic = "force-dynamic";

export default async function AdminLeadsPage() {
  const session = await requireAdminPage();
  return (
    <AdminLayoutShell user={session}>
      <Suspense fallback={<p className="text-xs text-slate-500">Loading leads...</p>}>
        <LeadsBoardClient />
      </Suspense>
    </AdminLayoutShell>
  );
}
