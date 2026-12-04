import { requireAdminPage } from "@/lib/admin-page-guard";
import { AdminLayoutShell } from "@/components/admin/AdminLayoutShell";
import { TutorDetailClient } from "@/components/admin/TutorDetailClient";

export const dynamic = "force-dynamic";

export default async function AdminTutorDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await requireAdminPage();
  const { id } = await params;

  return (
    <AdminLayoutShell user={session}>
      <TutorDetailClient tutorId={id} />
    </AdminLayoutShell>
  );
}
