import { create } from 'zustand';
import type { AuthUser } from '@/types/api';
import { apiClient } from '@/services/apiClient';
import {
  clearTokens,
  getAccessToken,
  getRefreshToken,
  setAccessToken,
  setRefreshToken,
} from '@/services/tokenStorage';

interface AuthState {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isHydrated: boolean;
  setUser: (user: AuthUser | null) => void;
  setLoading: (loading: boolean) => void;
  setHydrated: (hydrated: boolean) => void;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  hydrate: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: false,
  isHydrated: false,

  setUser: (user) =>
    set({
      user,
      isAuthenticated: Boolean(user),
    }),

  setLoading: (loading) => set({ isLoading: loading }),

  setHydrated: (hydrated) => set({ isHydrated: hydrated }),

  login: async (email, password) => {
    set({ isLoading: true });
    try {
      const response = await apiClient.auth.login({ email, password });
      await Promise.all([
        setAccessToken(response.access_token),
        setRefreshToken(response.refresh_token),
      ]);
      set({
        user: response.user,
        isAuthenticated: true,
      });
    } finally {
      set({ isLoading: false });
    }
  },

  register: async (email, password) => {
    set({ isLoading: true });
    try {
      const response = await apiClient.auth.register({ email, password });
      await Promise.all([
        setAccessToken(response.access_token),
        setRefreshToken(response.refresh_token),
      ]);
      set({
        user: response.user,
        isAuthenticated: true,
      });
    } finally {
      set({ isLoading: false });
    }
  },

  logout: async () => {
    set({ isLoading: true });
    try {
      const refreshToken = await getRefreshToken();
      if (refreshToken) {
        await apiClient.auth.logout({ refresh_token: refreshToken });
      }
    } catch {
    } finally {
      await clearTokens();
      set({
        user: null,
        isAuthenticated: false,
        isLoading: false,
      });
    }
  },

  hydrate: async () => {
    set({ isLoading: true });

    try {
      const accessToken = await getAccessToken();

      if (!accessToken) {
        await clearTokens();
        set({
          user: null,
          isAuthenticated: false,
        });
        return;
      }

      try {
        const profile = await apiClient.user.getProfile();
        set({
          user: {
            id: profile.id,
            email: profile.email,
          },
          isAuthenticated: true,
        });
        return;
      } catch {
        const refreshToken = await getRefreshToken();

        if (!refreshToken) {
          await clearTokens();
          set({ user: null, isAuthenticated: false });
          return;
        }

        try {
          const refresh = await apiClient.auth.refresh({ refresh_token: refreshToken });
          await setAccessToken(refresh.access_token);

          const profile = await apiClient.user.getProfile();
          set({
            user: {
              id: profile.id,
              email: profile.email,
            },
            isAuthenticated: true,
          });
          return;
        } catch {
          await clearTokens();
          set({ user: null, isAuthenticated: false });
          return;
        }
      }
    } finally {
      set({
        isLoading: false,
        isHydrated: true,
      });
    }
  },
}));
