import { create } from "zustand";
import { persist } from "zustand/middleware";
import Cookies from "js-cookie";
import api from "./api";
import { User, AuthResponse } from "@/types";

interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  fetchMe: () => Promise<void>;
  hasPermission: (...permissions: string[]) => boolean;
  hasRole: (...roles: string[]) => boolean;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isLoading: false,
      isAuthenticated: false,

      login: async (email: string, password: string) => {
        set({ isLoading: true });
        try {
          const res = await api.post<AuthResponse>("/api/auth/login", {
            email,
            password,
          });

          const { user, access_token } = res.data.data;

          // Save token to cookie (7 days)
          Cookies.set("access_token", access_token, { expires: 7, sameSite: "lax" });

          set({
            user,
            token: access_token,
            isAuthenticated: true,
            isLoading: false,
          });
        } catch (error: any) {
          set({ isLoading: false });
          throw new Error(
            error.response?.data?.message || "Login gagal"
          );
        }
      },

      logout: () => {
        Cookies.remove("access_token");
        set({
          user: null,
          token: null,
          isAuthenticated: false,
        });
        if (typeof window !== "undefined") {
          window.location.href = "/login";
        }
      },

      fetchMe: async () => {
        const token = Cookies.get("access_token");
        if (!token) {
          set({ user: null, token: null, isAuthenticated: false });
          return;
        }

        try {
          const res = await api.get("/api/auth/me");
          set({
            user: res.data.data,
            token,
            isAuthenticated: true,
          });
        } catch {
          Cookies.remove("access_token");
          set({ user: null, token: null, isAuthenticated: false });
        }
      },

      hasPermission: (...permissions: string[]) => {
        const user = get().user;
        if (!user) return false;
        if (user.permissions.includes("*")) return true;
        return permissions.some((p) => user.permissions.includes(p));
      },

      hasRole: (...roles: string[]) => {
        const user = get().user;
        if (!user) return false;
        return roles.some((r) => user.roles.includes(r));
      },
    }),
    {
      name: "wa-auth-storage",
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
