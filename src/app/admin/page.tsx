import Link from "next/link";
import { AlertTriangle, ArrowRight, BarChart3, CheckCircle2, ClipboardList, UserCheck, Users } from "lucide-react";
import { requireAdminPage } from "@/lib/admin-page-guard";
import { AdminLayoutShell } from "@/components/admin/AdminLayoutShell";
import { prisma } from "@/lib/prisma";
import { LEAD_STATUS_LABELS, TUTOR_STATUS_LABELS } from "@/lib/constants";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const session = await requireAdminPage();
  const now = new Date();
  const startOfToday = new Date(now);
  startOfToday.setHours(0, 0, 0, 0);

  const [
    newLeadsToday,
    overdueSlaLeads,
    activeRequirements,
    shortlistedLeads,
    pendingTutors,
    approvedTutors,
    activePlacements,
    lostLeads,
    recentLeads,
    recentTutors,
  ] = await Promise.all([
    prisma.tuitionRequirement.count({ where: { createdAt: { gte: startOfToday } } }),
    prisma.tuitionRequirement.count({
      where: { slaDueAt: { lt: now }, status: { in: ["NEW", "CONTACTED"] } },
    }),
    prisma.tuitionRequirement.count({
      where: { status: { notIn: ["COMPLETED", "LOST"] } },
    }),
    prisma.tuitionRequirement.count({
      where: { status: { in: ["TUTORS_SHORTLISTED", "PARENT_REVIEWING"] } },
    }),
    prisma.tutorProfile.count({
      where: { status: { in: ["APPLIED", "UNDER_REVIEW", "VERIFICATION_PENDING"] } },
    }),
    prisma.tutorProfile.count({ where: { status: { in: ["APPROVED", "ACTIVE"] } } }),
    prisma.placement.count({ where: { status: "ACTIVE" } }),
    prisma.tuitionRequirement.count({ where: { status: "LOST" } }),
    prisma.tuitionRequirement.findMany({
      include: { parent: { select: { name: true, mobile: true } } },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
    prisma.tutorProfile.findMany({
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
  ]);

  const kpiCards = [
    {
      label: "New Leads Today",
      value: newLeadsToday,
      color: "text-[#3B43DC]",
      href: "/admin/leads",
    },
    {
      label: "Overdue (>24h SLA)",
      value: overdueSlaLeads,
      color: overdueSlaLeads > 0 ? "text-red-600" : "text-emerald-600",
      href: "/admin/leads?overdue=true",
    },
    {
      label: "Active Requirements",
      value: activeRequirements,
      color: "text-[#171B36]",
      href: "/admin/leads",
    },
    {
      label: "Shortlisted / Reviewing",
      value: shortlistedLeads,
      color: "text-[#FF6B1A]",
      href: "/admin/leads",
    },
    {
      label: "Pending Tutor Verification",
      value: pendingTutors,
      color: "text-amber-600",
      href: "/admin/tutors?status=APPLIED",
    },
    {
      label: "Verified Tutors",
      value: approvedTutors,
      color: "text-emerald-600",
      href: "/admin/tutors?status=APPROVED",
    },
    {
      label: "Active Placements",
      value: activePlacements,
      color: "text-[#3B43DC]",
      href: "/admin/placements",
    },
    {
      label: "Lost Leads",
      value: lostLeads,
      color: "text-slate-500",
      href: "/admin/leads?status=LOST",
    },
  ];

  return (
    <AdminLayoutShell user={session}>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-extrabold text-[#171B36]">
              Consultancy Command Center
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Track SLA compliance, tutor verification queue, and active matches.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/admin/analytics"
              className="inline-flex items-center gap-2 rounded-xl bg-[#3B43DC] hover:bg-[#282FA8] text-white px-4 py-2.5 text-xs font-bold shadow-sm"
            >
              <BarChart3 className="w-4 h-4" />
              Complete Analytics
            </Link>
            {overdueSlaLeads > 0 && (
              <Link
                href="/admin/leads?overdue=true"
                className="inline-flex items-center gap-2 rounded-xl bg-red-600 hover:bg-red-700 text-white px-4 py-2.5 text-xs font-bold shadow-sm"
              >
                <AlertTriangle className="w-4 h-4" />
                {overdueSlaLeads} Overdue SLA Lead(s)
              </Link>
            )}
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {kpiCards.map((card) => (
            <Link
              key={card.label}
              href={card.href}
              className="card-interactive-sm rounded-2xl bg-white border border-slate-200 p-5 hover:border-[#3B43DC] shadow-sm"
            >
              <p className="text-xs font-bold text-slate-500">{card.label}</p>
              <p className={`text-3xl font-extrabold mt-2 ${card.color}`}>
                {card.value}
              </p>
            </Link>
          ))}
        </div>

        {/* Two Column Summary */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-extrabold text-[#171B36] flex items-center gap-2">
                <ClipboardList className="w-4 h-4 text-[#FF6B1A]" />
                Latest Parent Leads
              </h2>
              <Link
                href="/admin/leads"
                className="text-xs font-bold text-[#3B43DC] hover:underline flex items-center gap-1"
              >
                All Leads <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <div className="divide-y divide-slate-100">
              {recentLeads.map((lead) => (
                <Link
                  key={lead.id}
                  href={`/admin/leads/${lead.id}`}
                  className="py-3 flex items-center justify-between gap-3 hover:bg-slate-50 px-2 rounded-lg transition"
                >
                  <div>
                    <p className="text-sm font-bold text-[#171B36]">
                      {lead.parent.name}{" "}
                      <span className="font-mono text-xs text-slate-400">
                        ({lead.referenceCode})
                      </span>
                    </p>
                    <p className="text-xs text-slate-500">
                      {lead.classGrade} • {lead.board} • {lead.locality}
                    </p>
                  </div>
                  <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-indigo-50 text-[#3B43DC] shrink-0">
                    {LEAD_STATUS_LABELS[lead.status] || lead.status}
                  </span>
                </Link>
              ))}
              {recentLeads.length === 0 && (
                <p className="text-xs text-slate-500 py-4">No leads recorded yet.</p>
              )}
            </div>
          </div>

          <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-extrabold text-[#171B36] flex items-center gap-2">
                <Users className="w-4 h-4 text-[#3B43DC]" />
                Recent Tutor Applications
              </h2>
              <Link
                href="/admin/tutors"
                className="text-xs font-bold text-[#3B43DC] hover:underline flex items-center gap-1"
              >
                All Tutors <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <div className="divide-y divide-slate-100">
              {recentTutors.map((t) => (
                <Link
                  key={t.id}
                  href={`/admin/tutors/${t.id}`}
                  className="py-3 flex items-center justify-between gap-3 hover:bg-slate-50 px-2 rounded-lg transition"
                >
                  <div>
                    <p className="text-sm font-bold text-[#171B36]">
                      {t.fullName}{" "}
                      <span className="font-mono text-xs text-slate-400">
                        ({t.referenceCode})
                      </span>
                    </p>
                    <p className="text-xs text-slate-500">
                      {t.locality} • {t.subjects.slice(0, 3).join(", ")}
                    </p>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full shrink-0 ${
                      t.status === "APPROVED" || t.status === "ACTIVE"
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-amber-50 text-amber-800"
                    }`}
                  >
                    {t.status === "APPROVED" || t.status === "ACTIVE" ? (
                      <CheckCircle2 className="w-3 h-3" />
                    ) : (
                      <UserCheck className="w-3 h-3" />
                    )}
                    {TUTOR_STATUS_LABELS[t.status] || t.status}
                  </span>
                </Link>
              ))}
              {recentTutors.length === 0 && (
                <p className="text-xs text-slate-500 py-4">No tutors registered yet.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </AdminLayoutShell>
  );
}
