"use client";

import { useAuthStore } from "@/lib/auth-store";

export default function DashboardPage() {
  const { user } = useAuthStore();

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <h1 className="text-2xl font-bold text-white mb-2">Inbox</h1>
      <p className="text-slate-400 mb-8">
        Selamat datang, {user?.full_name || user?.email}
      </p>

      <div className="bg-slate-900 border border-slate-800 rounded-xl p-8 text-center">
        <p className="text-slate-400">
          Halaman Inbox masih dalam development.
        </p>
        <p className="text-slate-500 text-sm mt-2">
          Role kamu: <span className="text-primary-400">{user?.roles?.join(", ")}</span>
        </p>
        <p className="text-slate-500 text-sm mt-1">
          Total permission: <span className="text-primary-400">{user?.permissions?.length}</span>
        </p>
      </div>
    </div>
  );
}
