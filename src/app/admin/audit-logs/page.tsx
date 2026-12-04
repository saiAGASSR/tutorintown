import { redirect } from "next/navigation";
import { requireAdminPage } from "@/lib/admin-page-guard";
import { AdminLayoutShell } from "@/components/admin/AdminLayoutShell";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminAuditLogsPage() {
  const session = await requireAdminPage();
  if (session.role !== "SUPER_ADMIN") {
    redirect("/admin");
  }

  const logs = await prisma.auditLog.findMany({
    include: { actor: { select: { name: true, email: true, role: true } } },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return (
    <AdminLayoutShell user={session}>
      <div className="space-y-5">
        <div>
          <h1 className="text-2xl font-extrabold text-[#171B36]">
            Security &amp; Document Audit Logs
          </h1>
          <p className="text-xs text-slate-500">
            Immutable trail of staff logins, lead/tutor status updates, and private document views.
          </p>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 overflow-x-auto shadow-sm">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase text-slate-500">
                <th className="py-3 px-4">Timestamp</th>
                <th className="py-3 px-4">Staff</th>
                <th className="py-3 px-4">Action</th>
                <th className="py-3 px-4">Entity</th>
                <th className="py-3 px-4">IP</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {logs.map((log) => (
                <tr key={log.id}>
                  <td className="py-2.5 px-4 text-slate-500 whitespace-nowrap">
                    {log.createdAt.toISOString()}
                  </td>
                  <td className="py-2.5 px-4 font-semibold text-[#171B36]">
                    {log.actor?.name || "System"} ({log.actor?.role || "-"})
                  </td>
                  <td className="py-2.5 px-4 font-mono font-bold text-[#3B43DC]">
                    {log.action}
                  </td>
                  <td className="py-2.5 px-4 text-slate-600">
                    {log.entityType}:{log.entityId}
                  </td>
                  <td className="py-2.5 px-4 font-mono text-slate-500">
                    {log.ipAddress || "-"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AdminLayoutShell>
  );
}
