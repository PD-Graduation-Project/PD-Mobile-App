import { create } from 'zustand';
import type { AuthUser } from '@/types/api';
import * as tokenStorage from './storage';

interface AuthState {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isHydrated: boolean;

  setUser: (user: AuthUser) => void;
  clearUser: () => void;
  setLoading: (loading: boolean) => void;
  setHydrated: (hydrated: boolean) => void;
  hydrate: () => Promise<void>;
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: true,
  isHydrated: false,

  setUser: (user) => set({ user, isAuthenticated: true, isLoading: false }),

  clearUser: () => set({ user: null, isAuthenticated: false, isLoading: false }),

  setLoading: (loading) => set({ isLoading: loading }),

  setHydrated: (hydrated) => set({ isHydrated: hydrated }),

  hydrate: async () => {
    try {
      const tokens = await tokenStorage.getTokens();
      if (tokens && !tokenStorage.isTokenExpired(tokens)) {
        // Tokens exist and aren't expired — user is authenticated
        // User data will be fetched by the app on mount
        set({ isAuthenticated: true, isLoading: false, isHydrated: true });
      } else if (tokens) {
        // Tokens exist but access token expired — will need refresh
        // Mark as authenticated since refresh token may still be valid
        set({ isAuthenticated: true, isLoading: false, isHydrated: true });
      } else {
        set({ isAuthenticated: false, isLoading: false, isHydrated: true });
      }
    } catch {
      set({ isAuthenticated: false, isLoading: false, isHydrated: true });
    }
  },

  logout: async () => {
    await tokenStorage.clearTokens();
    set({ user: null, isAuthenticated: false, isLoading: false });
  },
}));
