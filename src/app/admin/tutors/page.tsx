import { Suspense } from "react";
import { requireAdminPage } from "@/lib/admin-page-guard";
import { AdminLayoutShell } from "@/components/admin/AdminLayoutShell";
import { TutorsBoardClient } from "@/components/admin/TutorsBoardClient";

export const dynamic = "force-dynamic";

export default async function AdminTutorsPage() {
  const session = await requireAdminPage();
  return (
    <AdminLayoutShell user={session}>
      <Suspense fallback={<p className="text-xs text-slate-500">Loading tutors...</p>}>
        <TutorsBoardClient />
      </Suspense>
    </AdminLayoutShell>
  );
}
