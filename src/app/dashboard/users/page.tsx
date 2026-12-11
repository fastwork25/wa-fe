"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";
import { useAuthStore } from "@/lib/auth-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Role } from "@/types";
import { UserCog, Plus, X, Shield, Mail, User as UserIcon } from "lucide-react";

interface UserItem {
  id: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  is_active: boolean;
  created_at: string;
  roles: { id: string; name: string }[];
}

export default function UsersPage() {
  const { hasPermission } = useAuthStore();
  const [users, setUsers] = useState<UserItem[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Create User Modal
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({
    email: "",
    password: "",
    full_name: "",
    role_ids: [] as string[],
  });
  const [saving, setSaving] = useState(false);

  // Assign Role Modal
  const [assignUser, setAssignUser] = useState<UserItem | null>(null);
  const [assignRoleIds, setAssignRoleIds] = useState<string[]>([]);

  const canManage = hasPermission("user.manage");

  const fetchData = async () => {
    setLoading(true);
    setError("");
    try {
      const [usersRes, rolesRes] = await Promise.all([
        api.get("/api/roles/users/list"),
        api.get("/api/roles"),
      ]);
      setUsers(usersRes.data.data || []);
      setRoles(rolesRes.data.data || []);
    } catch (err: any) {
      setError(err.response?.data?.message || "Gagal memuat data user");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const resetForm = () => {
    setForm({ email: "", password: "", full_name: "", role_ids: [] });
  };

  const handleCreate = async () => {
    if (!form.email || !form.password) {
      setError("Email dan password wajib diisi");
      return;
    }
    if (form.password.length < 6) {
      setError("Password minimal 6 karakter");
      return;
    }

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      // 1. Create user
      const res = await api.post("/api/auth/register", {
        email: form.email,
        password: form.password,
        full_name: form.full_name || undefined,
      });

      const newUserId = res.data.data?.id;

      // 2. Assign roles if selected
      if (newUserId && form.role_ids.length > 0) {
        await api.post("/api/roles/assign", {
          user_id: newUserId,
          role_ids: form.role_ids,
        });
      }

      setSuccess("User berhasil dibuat");
      setShowCreate(false);
      resetForm();
      fetchData();
    } catch (err: any) {
      setError(err.response?.data?.message || "Gagal membuat user");
    } finally {
      setSaving(false);
    }
  };

  const openAssign = (user: UserItem) => {
    setAssignUser(user);
    setAssignRoleIds(user.roles.map((r) => r.id));
    setError("");
    setSuccess("");
  };

  const handleAssign = async () => {
    if (!assignUser) return;
    setSaving(true);
    setError("");
    try {
      await api.post("/api/roles/assign", {
        user_id: assignUser.id,
        role_ids: assignRoleIds,
      });
      setSuccess("Role berhasil diupdate");
      setAssignUser(null);
      fetchData();
    } catch (err: any) {
      setError(err.response?.data?.message || "Gagal assign role");
    } finally {
      setSaving(false);
    }
  };

  const toggleRole = (roleId: string, list: string[], setter: (v: string[]) => void) => {
    setter(
      list.includes(roleId)
        ? list.filter((id) => id !== roleId)
        : [...list, roleId]
    );
  };

  if (!canManage) {
    return (
      <div className="p-4 sm:p-6 lg:p-8">
        <p className="text-red-400">Anda tidak memiliki akses ke halaman ini.</p>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-6xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <UserCog className="w-6 h-6 text-primary-400" />
            Users
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Kelola user dan assign role
          </p>
        </div>
        <Button onClick={() => { setShowCreate(true); setError(""); setSuccess(""); }} size="sm">
          <Plus className="w-4 h-4" />
          Create User
        </Button>
      </div>

      {/* Alerts */}
      {error && (
        <div className="mb-4 bg-red-500/10 border border-red-500/30 text-red-400 text-sm rounded-lg px-4 py-3">
          {error}
        </div>
      )}
      {success && (
        <div className="mb-4 bg-green-500/10 border border-green-500/30 text-green-400 text-sm rounded-lg px-4 py-3">
          {success}
        </div>
      )}

      {/* Users Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-slate-500">Loading...</div>
        ) : users.length === 0 ? (
          <div className="p-12 text-center text-slate-500">Belum ada user</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-800 text-left text-slate-400">
                  <th className="px-4 py-3 font-medium">User</th>
                  <th className="px-4 py-3 font-medium hidden sm:table-cell">Roles</th>
                  <th className="px-4 py-3 font-medium hidden md:table-cell">Status</th>
                  <th className="px-4 py-3 font-medium hidden lg:table-cell">Created</th>
                  <th className="px-4 py-3 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {users.map((user) => (
                  <tr key={user.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-primary-600/30 flex items-center justify-center text-primary-300 font-semibold text-sm shrink-0">
                          {user.full_name?.[0] || user.email[0].toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <p className="font-medium text-white truncate">
                            {user.full_name || "—"}
                          </p>
                          <p className="text-xs text-slate-500 truncate">{user.email}</p>
                          {/* Mobile: show roles under name */}
                          <div className="flex flex-wrap gap-1 mt-1 sm:hidden">
                            {user.roles.length === 0 ? (
                              <span className="text-xs text-slate-600">No role</span>
                            ) : (
                              user.roles.map((r) => (
                                <span
                                  key={r.id}
                                  className="text-[10px] px-1.5 py-0.5 rounded bg-primary-600/20 text-primary-300"
                                >
                                  {r.name}
                                </span>
                              ))
                            )}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 hidden sm:table-cell">
                      <div className="flex flex-wrap gap-1">
                        {user.roles.length === 0 ? (
                          <span className="text-xs text-slate-600">No role</span>
                        ) : (
                          user.roles.map((r) => (
                            <span
                              key={r.id}
                              className="text-xs px-2 py-0.5 rounded-full bg-primary-600/20 text-primary-300"
                            >
                              {r.name}
                            </span>
                          ))
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell">
                      <span
                        className={`text-xs px-2 py-0.5 rounded-full ${
                          user.is_active
                            ? "bg-green-500/20 text-green-400"
                            : "bg-red-500/20 text-red-400"
                        }`}
                      >
                        {user.is_active ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="px-4 py-3 hidden lg:table-cell text-slate-500 text-xs">
                      {new Date(user.created_at).toLocaleDateString("id-ID")}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => openAssign(user)}
                      >
                        <Shield className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">Roles</span>
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ========== Create User Modal ========== */}
      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-md p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                <Plus className="w-5 h-5 text-primary-400" />
                Create User
              </h3>
              <button
                onClick={() => setShowCreate(false)}
                className="p-1 rounded hover:bg-slate-800 text-slate-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <Input
                id="create-email"
                label="Email"
                type="email"
                placeholder="user@company.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
              <Input
                id="create-password"
                label="Password"
                type="password"
                placeholder="Minimal 6 karakter"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
              />
              <Input
                id="create-name"
                label="Full Name (optional)"
                type="text"
                placeholder="John Doe"
                value={form.full_name}
                onChange={(e) => setForm({ ...form, full_name: e.target.value })}
              />

              {/* Select Roles */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Assign Roles
                </label>
                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {roles.map((role) => (
                    <label
                      key={role.id}
                      className={`flex items-center gap-3 p-2.5 rounded-lg border cursor-pointer transition-colors ${
                        form.role_ids.includes(role.id)
                          ? "border-primary-500/50 bg-primary-600/10"
                          : "border-slate-700 hover:border-slate-600"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={form.role_ids.includes(role.id)}
                        onChange={() =>
                          toggleRole(role.id, form.role_ids, (v) =>
                            setForm({ ...form, role_ids: v })
                          )
                        }
                        className="rounded border-slate-600 text-primary-500 focus:ring-primary-500"
                      />
                      <div>
                        <p className="text-sm text-white">{role.name}</p>
                        {role.description && (
                          <p className="text-xs text-slate-500">{role.description}</p>
                        )}
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => setShowCreate(false)}
                >
                  Cancel
                </Button>
                <Button className="flex-1" onClick={handleCreate} isLoading={saving}>
                  Create
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========== Assign Role Modal ========== */}
      {assignUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-md p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-lg font-semibold text-white">Assign Roles</h3>
                <p className="text-sm text-slate-400 mt-0.5">{assignUser.email}</p>
              </div>
              <button
                onClick={() => setAssignUser(null)}
                className="p-1 rounded hover:bg-slate-800 text-slate-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2 max-h-60 overflow-y-auto mb-6">
              {roles.map((role) => (
                <label
                  key={role.id}
                  className={`flex items-center gap-3 p-2.5 rounded-lg border cursor-pointer transition-colors ${
                    assignRoleIds.includes(role.id)
                      ? "border-primary-500/50 bg-primary-600/10"
                      : "border-slate-700 hover:border-slate-600"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={assignRoleIds.includes(role.id)}
                    onChange={() =>
                      toggleRole(role.id, assignRoleIds, setAssignRoleIds)
                    }
                    className="rounded border-slate-600 text-primary-500 focus:ring-primary-500"
                  />
                  <div>
                    <p className="text-sm text-white">{role.name}</p>
                    {role.description && (
                      <p className="text-xs text-slate-500">{role.description}</p>
                    )}
                  </div>
                </label>
              ))}
            </div>

            <div className="flex gap-3">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => setAssignUser(null)}
              >
                Cancel
              </Button>
              <Button className="flex-1" onClick={handleAssign} isLoading={saving}>
                Save Roles
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
