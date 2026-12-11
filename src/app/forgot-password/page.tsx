"use client";

import { useState, FormEvent } from "react";
import Link from "next/link";
import api from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setMessage({ type: "", text: "" });
    setLoading(true);

    try {
      const res = await api.post("/api/auth/forgot-password", { email });
      setSent(true);
      setMessage({
        type: "success",
        text: res.data.message || "Link reset telah dikirim ke email Anda.",
      });
    } catch (err: any) {
      setMessage({
        type: "error",
        text: err.response?.data?.message || "Gagal mengirim link reset",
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
            <h1 className="text-2xl font-bold text-white">Forgot Password</h1>
            <p className="text-slate-400 mt-1 text-sm">
              Masukkan email untuk menerima link reset password
            </p>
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

          {!sent ? (
            <form onSubmit={handleSubmit} className="space-y-5">
              <Input
                id="email"
                label="Email"
                type="email"
                placeholder="you@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <Button type="submit" className="w-full" size="lg" isLoading={loading}>
                Send Reset Link
              </Button>
            </form>
          ) : (
            <p className="text-slate-400 text-sm text-center">
              Cek inbox atau folder spam email Anda. Link berlaku terbatas.
            </p>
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
