"use client";

import { useState, FormEvent, useRef, useEffect } from "react";
import api from "@/lib/api";
import { useAuthStore } from "@/lib/auth-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { User, Lock, Shield, Mail, Camera, Trash2 } from "lucide-react";

export default function ProfilePage() {
  const { user, fetchMe } = useAuthStore();

  const [fullName, setFullName] = useState(user?.full_name || "");
  const [savingName, setSavingName] = useState(false);
  const [nameMsg, setNameMsg] = useState({ type: "", text: "" });

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [savingPass, setSavingPass] = useState(false);
  const [passMsg, setPassMsg] = useState({ type: "", text: "" });

  const [uploading, setUploading] = useState(false);
  const [avatarMsg, setAvatarMsg] = useState({ type: "", text: "" });
  const [preview, setPreview] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setFullName(user?.full_name || "");
  }, [user?.full_name]);

  const handleUpdateName = async (e: FormEvent) => {
    e.preventDefault();
    setNameMsg({ type: "", text: "" });
    setSavingName(true);
    try {
      await api.put("/api/auth/profile", { full_name: fullName.trim() });
      await fetchMe();
      setNameMsg({ type: "success", text: "Nama berhasil diupdate" });
    } catch (err: any) {
      setNameMsg({
        type: "error",
        text: err.response?.data?.message || "Gagal update nama",
      });
    } finally {
      setSavingName(false);
    }
  };

  const handleChangePassword = async (e: FormEvent) => {
    e.preventDefault();
    setPassMsg({ type: "", text: "" });
    if (newPassword !== confirmPassword) {
      setPassMsg({ type: "error", text: "Konfirmasi password tidak cocok" });
      return;
    }
    if (newPassword.length < 6) {
      setPassMsg({ type: "error", text: "Password baru minimal 6 karakter" });
      return;
    }
    setSavingPass(true);
    try {
      await api.put("/api/auth/password", {
        current_password: currentPassword,
        new_password: newPassword,
      });
      setPassMsg({ type: "success", text: "Password berhasil diubah" });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err: any) {
      setPassMsg({
        type: "error",
        text: err.response?.data?.message || "Gagal mengubah password",
      });
    } finally {
      setSavingPass(false);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      setAvatarMsg({ type: "error", text: "Ukuran maksimal 2MB" });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setPreview(reader.result as string);
    reader.readAsDataURL(file);
  };

  const handleUploadAvatar = async () => {
    const file = fileRef.current?.files?.[0];
    if (!file) {
      setAvatarMsg({ type: "error", text: "Pilih file dulu" });
      return;
    }
    setUploading(true);
    setAvatarMsg({ type: "", text: "" });
    try {
      const formData = new FormData();
      formData.append("avatar", file);
      await api.post("/api/auth/avatar", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      await fetchMe();
      setPreview(null);
      if (fileRef.current) fileRef.current.value = "";
      setAvatarMsg({ type: "success", text: "Avatar berhasil diupload" });
    } catch (err: any) {
      setAvatarMsg({
        type: "error",
        text: err.response?.data?.message || "Gagal upload avatar",
      });
    } finally {
      setUploading(false);
    }
  };

  const handleRemoveAvatar = async () => {
    if (!confirm("Hapus foto profil?")) return;
    setUploading(true);
    setAvatarMsg({ type: "", text: "" });
    try {
      await api.delete("/api/auth/avatar");
      await fetchMe();
      setPreview(null);
      setAvatarMsg({ type: "success", text: "Avatar berhasil dihapus" });
    } catch (err: any) {
      setAvatarMsg({
        type: "error",
        text: err.response?.data?.message || "Gagal hapus avatar",
      });
    } finally {
      setUploading(false);
    }
  };

  const displayAvatar = preview || user?.avatar_url;

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-2xl">
      <h1 className="text-2xl font-bold text-white flex items-center gap-2 mb-2">
        <User className="w-6 h-6 text-primary-400" />
        Profile
      </h1>
      <p className="text-slate-400 text-sm mb-8">Kelola informasi akun Anda</p>

      {/* Avatar Card */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 mb-6">
        <h2 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
          <Camera className="w-4 h-4 text-primary-400" />
          Foto Profil
        </h2>

        {avatarMsg.text && (
          <div
            className={`mb-4 text-sm rounded-lg px-4 py-3 ${
              avatarMsg.type === "success"
                ? "bg-green-500/10 border border-green-500/30 text-green-400"
                : "bg-red-500/10 border border-red-500/30 text-red-400"
            }`}
          >
            {avatarMsg.text}
          </div>
        )}

        <div className="flex flex-col sm:flex-row items-start gap-6">
          <div className="relative">
            {displayAvatar ? (
              <img
                src={displayAvatar}
                alt="Avatar"
                className="w-24 h-24 rounded-full object-cover border-2 border-slate-700"
              />
            ) : (
              <div className="w-24 h-24 rounded-full bg-primary-600/30 flex items-center justify-center text-primary-300 font-bold text-3xl border-2 border-slate-700">
                {user?.full_name?.[0] || user?.email?.[0]?.toUpperCase() || "U"}
              </div>
            )}
          </div>

          <div className="flex-1 space-y-3 w-full">
            <input
              ref={fileRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              onChange={handleFileSelect}
              className="block w-full text-sm text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-primary-600 file:text-white hover:file:bg-primary-700 file:cursor-pointer"
            />
            <p className="text-xs text-slate-500">JPG, PNG, WEBP, GIF. Maksimal 2MB.</p>
            <div className="flex flex-wrap gap-2">
              <Button size="sm" onClick={handleUploadAvatar} isLoading={uploading} disabled={!preview}>
                <Camera className="w-4 h-4" />
                Upload
              </Button>
              {user?.avatar_url && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={handleRemoveAvatar}
                  disabled={uploading}
                >
                  <Trash2 className="w-4 h-4" />
                  Hapus
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Account Info */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 mb-6">
        <div className="flex items-center gap-4 mb-6">
          {user?.avatar_url ? (
            <img
              src={user.avatar_url}
              alt=""
              className="w-16 h-16 rounded-full object-cover"
            />
          ) : (
            <div className="w-16 h-16 rounded-full bg-primary-600/30 flex items-center justify-center text-primary-300 font-bold text-2xl">
              {user?.full_name?.[0] || user?.email?.[0]?.toUpperCase() || "U"}
            </div>
          )}
          <div>
            <p className="text-lg font-semibold text-white">{user?.full_name || "—"}</p>
            <p className="text-sm text-slate-400 flex items-center gap-1.5 mt-0.5">
              <Mail className="w-3.5 h-3.5" />
              {user?.email}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {user?.roles?.map((role) => (
            <span
              key={role}
              className="inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full bg-primary-600/20 text-primary-300"
            >
              <Shield className="w-3 h-3" />
              {role}
            </span>
          ))}
        </div>
      </div>

      {/* Edit Name */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 mb-6">
        <h2 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
          <User className="w-4 h-4 text-primary-400" />
          Edit Full Name
        </h2>
        {nameMsg.text && (
          <div
            className={`mb-4 text-sm rounded-lg px-4 py-3 ${
              nameMsg.type === "success"
                ? "bg-green-500/10 border border-green-500/30 text-green-400"
                : "bg-red-500/10 border border-red-500/30 text-red-400"
            }`}
          >
            {nameMsg.text}
          </div>
        )}
        <form onSubmit={handleUpdateName} className="space-y-4">
          <Input
            id="full_name"
            label="Full Name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Nama lengkap Anda"
          />
          <Button type="submit" isLoading={savingName} size="sm">
            Save Name
          </Button>
        </form>
      </div>

      {/* Change Password */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
        <h2 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
          <Lock className="w-4 h-4 text-primary-400" />
          Change Password
        </h2>
        {passMsg.text && (
          <div
            className={`mb-4 text-sm rounded-lg px-4 py-3 ${
              passMsg.type === "success"
                ? "bg-green-500/10 border border-green-500/30 text-green-400"
                : "bg-red-500/10 border border-red-500/30 text-red-400"
            }`}
          >
            {passMsg.text}
          </div>
        )}
        <form onSubmit={handleChangePassword} className="space-y-4">
          <Input
            id="current_password"
            label="Current Password"
            type="password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            required
          />
          <Input
            id="new_password"
            label="New Password"
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            required
          />
          <Input
            id="confirm_password"
            label="Confirm New Password"
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
          />
          <Button type="submit" isLoading={savingPass} size="sm">
            Change Password
          </Button>
        </form>
      </div>
    </div>
  );
}
