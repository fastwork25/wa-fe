"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";
import { useAuthStore } from "@/lib/auth-store";
import { Button } from "@/components/ui/button";
import { Role, Permission } from "@/types";
import { Shield, Plus, Pencil, Trash2, Check, X } from "lucide-react";

export default function RolesPage() {
  const { hasPermission } = useAuthStore();
  const [roles, setRoles] = useState<Role[]>([]);
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  const [selectedKeys, setSelectedKeys] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Create role modal
  const [showCreate, setShowCreate] = useState(false);
  const [newName, setNewName] = useState("");
  const [newDesc, setNewDesc] = useState("");

  const canManage = hasPermission("role.manage");

  const fetchData = async () => {
    setLoading(true);
    try {
      const [rolesRes, permsRes] = await Promise.all([
        api.get("/api/roles"),
        api.get("/api/roles/permissions"),
      ]);
      setRoles(rolesRes.data.data || []);
      setPermissions(permsRes.data.data || []);
    } catch (err: any) {
      setError(err.response?.data?.message || "Gagal memuat data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const selectRole = async (role: Role) => {
    setSelectedRole(role);
    setSuccess("");
    setError("");
    try {
      const res = await api.get(`/api/roles/${role.id}`);
      const fullRole = res.data.data;
      setSelectedRole(fullRole);
      setSelectedKeys((fullRole.permissions || []).map((p: Permission) => p.key));
    } catch (err: any) {
      setError(err.response?.data?.message || "Gagal memuat detail role");
    }
  };

  const togglePermission = (key: string) => {
    setSelectedKeys((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  const savePermissions = async () => {
    if (!selectedRole) return;
    setSaving(true);
    setError("");
    setSuccess("");
    try {
      await api.put(`/api/roles/${selectedRole.id}`, {
        permission_keys: selectedKeys,
      });
      setSuccess("Permission berhasil disimpan");
      fetchData();
    } catch (err: any) {
      setError(err.response?.data?.message || "Gagal menyimpan");
    } finally {
      setSaving(false);
    }
  };

  const createRole = async () => {
    if (!newName.trim()) return;
    setSaving(true);
    try {
      await api.post("/api/roles", {
        name: newName.trim(),
        description: newDesc.trim() || undefined,
      });
      setShowCreate(false);
      setNewName("");
      setNewDesc("");
      setSuccess("Role berhasil dibuat");
      fetchData();
    } catch (err: any) {
      setError(err.response?.data?.message || "Gagal membuat role");
    } finally {
      setSaving(false);
    }
  };

  const deleteRole = async (role: Role) => {
    if (role.is_system) {
      setError("Role system tidak boleh dihapus");
      return;
    }
    if (!confirm(`Hapus role "${role.name}"?`)) return;
    try {
      await api.delete(`/api/roles/${role.id}`);
      if (selectedRole?.id === role.id) setSelectedRole(null);
      setSuccess("Role berhasil dihapus");
      fetchData();
    } catch (err: any) {
      setError(err.response?.data?.message || "Gagal menghapus role");
    }
  };

  // Group permissions
  const grouped = permissions.reduce<Record<string, Permission[]>>((acc, p) => {
    const group = p.group_name || "Other";
    if (!acc[group]) acc[group] = [];
    acc[group].push(p);
    return acc;
  }, {});

  if (!canManage) {
    return (
      <div className="p-8">
        <p className="text-red-400">Anda tidak memiliki akses ke halaman ini.</p>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <Shield className="w-6 h-6 text-primary-400" />
            Roles & Permissions
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Kelola role dan permission secara dinamis
          </p>
        </div>
        <Button onClick={() => setShowCreate(true)} size="sm">
          <Plus className="w-4 h-4" />
          Create Role
        </Button>
      </div>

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

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Role List */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-800">
            <h2 className="font-semibold text-white text-sm">Roles</h2>
          </div>
          {loading ? (
            <div className="p-8 text-center text-slate-500">Loading...</div>
          ) : (
            <div className="divide-y divide-slate-800">
              {roles.map((role) => (
                <div
                  key={role.id}
                  onClick={() => selectRole(role)}
                  className={`px-4 py-3 cursor-pointer transition-colors flex items-center justify-between group ${
                    selectedRole?.id === role.id
                      ? "bg-primary-600/20"
                      : "hover:bg-slate-800/50"
                  }`}
                >
                  <div>
                    <p className="text-sm font-medium text-white">{role.name}</p>
                    <p className="text-xs text-slate-500">
                      {role.is_system ? "System" : "Custom"}
                    </p>
                  </div>
                  {!role.is_system && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteRole(role);
                      }}
                      className="opacity-0 group-hover:opacity-100 p-1.5 rounded hover:bg-red-500/20 text-slate-400 hover:text-red-400 transition"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Permission Matrix */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between">
            <h2 className="font-semibold text-white text-sm">
              {selectedRole
                ? `Permissions — ${selectedRole.name}`
                : "Pilih role untuk mengatur permission"}
            </h2>
            {selectedRole && (
              <Button size="sm" onClick={savePermissions} isLoading={saving}>
                <Check className="w-4 h-4" />
                Save
              </Button>
            )}
          </div>

          {!selectedRole ? (
            <div className="p-12 text-center text-slate-500">
              Pilih role di sebelah kiri
            </div>
          ) : (
            <div className="p-4 space-y-6 max-h-[60vh] overflow-y-auto">
              {Object.entries(grouped).map(([group, perms]) => (
                <div key={group}>
                  <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">
                    {group}
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {perms.map((perm) => {
                      const checked = selectedKeys.includes(perm.key);
                      return (
                        <label
                          key={perm.key}
                          className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                            checked
                              ? "border-primary-500/50 bg-primary-600/10"
                              : "border-slate-700 hover:border-slate-600"
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => togglePermission(perm.key)}
                            className="mt-0.5 rounded border-slate-600 text-primary-500 focus:ring-primary-500"
                          />
                          <div>
                            <p className="text-sm text-white font-medium">{perm.key}</p>
                            <p className="text-xs text-slate-500">{perm.description}</p>
                          </div>
                        </label>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Create Role Modal */}
      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-md p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-white">Create New Role</h3>
              <button
                onClick={() => setShowCreate(false)}
                className="p-1 rounded hover:bg-slate-800 text-slate-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-slate-300 mb-1.5">Name</label>
                <input
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                  placeholder="e.g. Supervisor"
                />
              </div>
              <div>
                <label className="block text-sm text-slate-300 mb-1.5">Description</label>
                <input
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                  placeholder="Optional"
                />
              </div>
              <div className="flex gap-3 pt-2">
                <Button variant="outline" className="flex-1" onClick={() => setShowCreate(false)}>
                  Cancel
                </Button>
                <Button className="flex-1" onClick={createRole} isLoading={saving}>
                  Create
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
