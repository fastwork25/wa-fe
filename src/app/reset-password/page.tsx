"use client";

import { useState, useEffect, FormEvent, Suspense } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import api from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

function ResetPasswordForm() {
  const router = useRouter();
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });
  const [done, setDone] = useState(false);

  useEffect(() => {
    // Supabase puts tokens in URL hash: #access_token=...&type=recovery
    if (typeof window === "undefined") return;

    const hash = window.location.hash.substring(1);
    const params = new URLSearchParams(hash);
    const token = params.get("access_token");
    const type = params.get("type");

    // Also support query param fallback
    const search = new URLSearchParams(window.location.search);
    const tokenFromQuery = search.get("access_token");

    if (token && (type === "recovery" || !type)) {
      setAccessToken(token);
    } else if (tokenFromQuery) {
      setAccessToken(tokenFromQuery);
    } else {
      setMessage({
        type: "error",
        text: "Link reset tidak valid atau sudah expired. Minta link baru.",
      });
    }
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setMessage({ type: "", text: "" });

    if (!accessToken) {
      setMessage({ type: "error", text: "Token tidak ditemukan" });
      return;
    }
    if (newPassword !== confirmPassword) {
      setMessage({ type: "error", text: "Konfirmasi password tidak cocok" });
      return;
    }
    if (newPassword.length < 6) {
      setMessage({ type: "error", text: "Password minimal 6 karakter" });
      return;
    }

    setLoading(true);
    try {
      await api.post("/api/auth/reset-password", {
        access_token: accessToken,
        new_password: newPassword,
      });
      setDone(true);
      setMessage({
        type: "success",
        text: "Password berhasil direset. Silakan login.",
      });
      setTimeout(() => router.push("/login"), 2500);
    } catch (err: any) {
      setMessage({
        type: "error",
        text: err.response?.data?.message || "Gagal reset password",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 p-4">
      <div className="w-full max-w-md">
        <div className="bg-slate-900/80 backdrop-blur-xl border border-slate-700/50 rounded-2xl shadow-2xl p-8">
          <div className="text-center mb-8">
            <h1 className="text-2xl font-bold text-white">Reset Password</h1>
            <p className="text-slate-400 mt-1 text-sm">Masukkan password baru Anda</p>
          </div>

          {message.text && (
            <div
              className={`mb-5 text-sm rounded-lg px-4 py-3 ${
                message.type === "success"
                  ? "bg-green-500/10 border border-green-500/30 text-green-400"
                  : "bg-red-500/10 border border-red-500/30 text-red-400"
              }`}
            >
              {message.text}
            </div>
          )}

          {!done && accessToken && (
            <form onSubmit={handleSubmit} className="space-y-5">
              <Input
                id="new_password"
                label="New Password"
                type="password"
                placeholder="Minimal 6 karakter"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
              />
              <Input
                id="confirm_password"
                label="Confirm Password"
                type="password"
                placeholder="Ulangi password baru"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
              <Button type="submit" className="w-full" size="lg" isLoading={loading}>
                Reset Password
              </Button>
            </form>
          )}

          <p className="text-center mt-6">
            <Link href="/login" className="text-sm text-primary-400 hover:text-primary-300">
              ← Kembali ke Login
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-slate-950">
          <div className="animate-spin w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full" />
        </div>
      }
    >
      <ResetPasswordForm />
    </Suspense>
  );
}
