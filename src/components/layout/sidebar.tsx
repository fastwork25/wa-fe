"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuthStore } from "@/lib/auth-store";
import { cn } from "@/lib/utils";
import {
  Inbox,
  Users,
  Megaphone,
  FileText,
  BarChart3,
  Settings,
  Shield,
  UserCog,
  LogOut,
  MessageSquare,
  User,
  X,
} from "lucide-react";

const navItems = [
  { href: "/dashboard", label: "Inbox", icon: Inbox, permission: "inbox.view" },
  { href: "/dashboard/contacts", label: "Contacts", icon: Users, permission: "contact.view" },
  { href: "/dashboard/campaigns", label: "Campaigns", icon: Megaphone, permission: "campaign.view" },
  { href: "/dashboard/templates", label: "Templates", icon: FileText, permission: "template.view" },
  { href: "/dashboard/analytics", label: "Analytics", icon: BarChart3, permission: "analytics.view" },
  { href: "/dashboard/users", label: "Users", icon: UserCog, permission: "user.manage" },
  { href: "/dashboard/roles", label: "Roles", icon: Shield, permission: "role.manage" },
  { href: "/dashboard/settings", label: "Settings", icon: Settings, permission: "settings.general" },
  { href: "/dashboard/profile", label: "Profile", icon: User, permission: null },
];

interface SidebarProps {
  open: boolean;
  onClose: () => void;
}

export function Sidebar({ open, onClose }: SidebarProps) {
  const pathname = usePathname();
  const { user, logout, hasPermission } = useAuthStore();

  return (
    <>
      {/* Mobile Overlay */}
      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed lg:sticky top-0 left-0 z-50 h-screen w-64 bg-slate-900 border-r border-slate-800 flex flex-col transition-transform duration-300 ease-in-out",
          open ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}
      >
        {/* Logo + Close (mobile) */}
        <div className="h-16 flex items-center justify-between px-5 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-primary-600 flex items-center justify-center">
              <MessageSquare className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="font-semibold text-white text-sm">WA Dashboard</p>
              <p className="text-xs text-slate-500">Business</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="lg:hidden p-1.5 rounded-lg hover:bg-slate-800 text-slate-400"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            if (item.permission && !hasPermission(item.permission)) return null;

            const isActive =
              pathname === item.href ||
              (item.href !== "/dashboard" && pathname.startsWith(item.href));
            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                  isActive
                    ? "bg-primary-600/20 text-primary-400"
                    : "text-slate-400 hover:bg-slate-800 hover:text-slate-200"
                )}
              >
                <Icon className="w-5 h-5 shrink-0" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* User */}
        <div className="p-4 border-t border-slate-800">
          <div className="flex items-center gap-3 mb-3">
            {user?.avatar_url ? (
              <img
                src={user.avatar_url}
                alt=""
                className="w-9 h-9 rounded-full object-cover shrink-0 border border-slate-700"
              />
            ) : (
              <div className="w-9 h-9 rounded-full bg-primary-600/30 flex items-center justify-center text-primary-300 font-semibold text-sm shrink-0">
                {user?.full_name?.[0] || user?.email?.[0]?.toUpperCase() || "U"}
              </div>
            )}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white truncate">
                {user?.full_name || user?.email}
              </p>
              <p className="text-xs text-slate-500 truncate">
                {user?.roles?.[0] || "User"}
              </p>
            </div>
          </div>
          <button
            onClick={logout}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-slate-400 hover:bg-slate-800 hover:text-red-400 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      </aside>
    </>
  );
}
