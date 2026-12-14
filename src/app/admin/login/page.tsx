"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { MotionPage } from "@/components/MotionPage";
import Link from "next/link";
import { GraduationCap, Lock } from "lucide-react";
import { BRAND } from "@/lib/constants";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Sign in failed");
      } else {
        router.push("/admin");
        router.refresh();
      }
    } catch {
      setError("Network error while signing in");
    } finally {
      setLoading(false);
    }
  }

  return (
    <MotionPage admin className="min-h-screen bg-gradient-to-br from-[#171B36] via-[#2B33BA] to-[#3B43DC] flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-2xl space-y-6">
        <div className="text-center">
          <Link href="/" transitionTypes={["return"]} className="inline-flex items-center gap-2 mb-3">
            <span className="w-10 h-10 rounded-xl bg-[#FF6B1A] text-white flex items-center justify-center">
              <GraduationCap className="w-6 h-6" />
            </span>
            <span className="text-xl font-extrabold text-[#171B36]">
              {BRAND.name}
            </span>
          </Link>
          <h1 className="text-lg font-extrabold text-[#171B36] flex items-center justify-center gap-1.5">
            <Lock className="w-4 h-4 text-[#3B43DC]" />
            Consultancy Admin Login
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Authorized staff only. All access and document views are audited.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Staff Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@tutorintown.in"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#3B43DC]"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#3B43DC]"
            />
          </div>

          {error && (
            <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-2.5 text-xs text-red-700 font-semibold">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-[#FF6B1A] hover:bg-[#E55A0E] disabled:opacity-60 text-white py-3 text-sm font-bold shadow transition"
          >
            {loading ? "Signing in..." : "Sign In to CRM"}
          </button>
        </form>

        <div className="text-center">
          <Link href="/" transitionTypes={["return"]} className="text-xs font-semibold text-slate-500 hover:text-[#3B43DC]">
            ← Back to Public Website
          </Link>
        </div>
      </div>
    </MotionPage>
  );
}
