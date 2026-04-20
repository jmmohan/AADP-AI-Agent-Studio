import { create } from "zustand";
import { api } from "../lib/api.js";
import { connectSocket, disconnectSocket } from "../lib/socket.js";

interface User {
  id: string;
  email: string;
  name: string;
  role: string;
  avatarUrl: string | null;
}

interface AuthStore {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  checkAuth: () => Promise<void>;
}

export const useAuthStore = create<AuthStore>((set) => ({
  user: null,
  isAuthenticated: !!localStorage.getItem("aadp_token"),
  isLoading: true,
  login: async (email, password) => {
    const { data } = await api.post("/auth/login", { email, password });
    localStorage.setItem("aadp_token", data.data.token);
    localStorage.setItem("aadp_refresh", data.data.refreshToken);
    set({ user: data.data.user, isAuthenticated: true });
    connectSocket();
  },
  logout: () => {
    api.post("/auth/logout").catch(() => {});
    localStorage.removeItem("aadp_token");
    localStorage.removeItem("aadp_refresh");
    set({ user: null, isAuthenticated: false });
    disconnectSocket();
  },
  checkAuth: async () => {
    const token = localStorage.getItem("aadp_token");
    // Demo mode — skip API call and preserve existing auth state
    if (token === "demo-token") {
      set((state) => ({
        isAuthenticated: true,
        isLoading: false,
        user: state.user ?? {
          id: "demo-user",
          email: "admin@aadp.dev",
          name: "Demo User",
          role: "admin",
          avatarUrl: null,
        },
      }));
      return;
    }
    try {
      const { data } = await api.get("/auth/me");
      set({ user: data.data, isAuthenticated: true, isLoading: false });
      connectSocket();
    } catch {
      set({ user: null, isAuthenticated: false, isLoading: false });
    }
  },
}));
