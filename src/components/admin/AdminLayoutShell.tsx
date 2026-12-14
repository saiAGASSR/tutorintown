"use client";

import { MotionPage } from "../MotionPage";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BarChart3,
  Briefcase,
  ClipboardList,
  FileText,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  ShieldAlert,
  Users,
} from "lucide-react";
import { BRAND } from "@/lib/constants";

interface AdminLayoutShellProps {
  user: {
    name: string;
    email: string;
    role: string;
  };
  children: React.ReactNode;
}

const NAV = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/admin/leads", label: "Parent Leads", icon: ClipboardList },
  { href: "/admin/tutors", label: "Tutors & Docs", icon: Users },
  { href: "/admin/placements", label: "Placements", icon: Briefcase },
  { href: "/admin/content", label: "Reviews & Areas", icon: FileText },
  { href: "/admin/audit-logs", label: "Audit Logs", icon: ShieldAlert },
];

export function AdminLayoutShell({ user, children }: AdminLayoutShellProps) {
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/admin/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="w-full lg:w-64 bg-[#171B36] text-slate-200 flex flex-col shrink-0">
        <div className="px-5 py-5 border-b border-white/10 flex items-center justify-between lg:justify-start gap-2.5">
          <Link href="/" transitionTypes={["return"]} className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-xl bg-[#FF6B1A] text-white flex items-center justify-center">
              <GraduationCap className="w-5 h-5" />
            </span>
            <div>
              <span className="block text-sm font-extrabold text-white">
                {BRAND.name}
              </span>
              <span className="block text-[10px] uppercase tracking-wider text-indigo-300">
                Consultancy CRM
              </span>
            </div>
          </Link>
        </div>

        <nav className="flex lg:flex-col overflow-x-auto gap-1 p-3 flex-1">
          {NAV.map((item) => {
            if (item.href === "/admin/audit-logs" && user.role !== "SUPER_ADMIN") {
              return null;
            }
            const Icon = item.icon;
            const active =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                transitionTypes={item.href === "/admin" ? ["return"] : undefined}
                className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition ${
                  active
                    ? "bg-[#3B43DC] text-white"
                    : "text-slate-300 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="text-xs font-bold text-white truncate">{user.name}</p>
            <p className="text-[10px] text-indigo-300 truncate">{user.role}</p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            title="Sign out"
            className="p-2 rounded-lg text-slate-300 hover:bg-white/10 hover:text-white"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <MotionPage className="flex-1 min-w-0 bg-slate-100" admin>
        <main className="admin-main p-4 sm:p-6 lg:p-8 overflow-x-clip">{children}</main>
      </MotionPage>
    </div>
  );
}
