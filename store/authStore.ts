import { create } from 'zustand';
import type { AuthUser } from '@/types/api';
import {
  clearTokens,
  getAccessToken,
  getRefreshToken,
  setAccessToken,
  setRefreshToken,
} from '@/services/tokenStorage';
import { queryClient } from '@/providers/QueryProvider';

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

async function resetSessionState(): Promise<void> {
  const [{ useTestsStore }, { useActiveGroupStore }] = await Promise.all([
    import('@/store/testsStore'),
    import('@/store/activeGroupStore'),
  ]);

  useTestsStore.getState().resetAllTests();
  useActiveGroupStore.getState().clearGroup();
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
      const { realApi } = await import('@/services/realApi');
      const response = await realApi.auth.login({ email, password });
      await Promise.all([
        setAccessToken(response.access_token),
        setRefreshToken(response.refresh_token),
      ]);
      // Wipe any stale cache from a previous session / user
      queryClient.clear();
      await resetSessionState();
      set({
        user: response.user,
        isAuthenticated: true,
      });
    } catch (err: any) {
      const status = err?.response?.status || err?.status;
      if (status === 401) {
        throw new Error('Invalid email or password. Please try again.');
      }
      if (status && status >= 500) {
        const detail = err?.response?.data?.detail;
        throw new Error(detail || 'Server error. Please try again later.');
      }
      if (err?.message?.includes('Network request failed')) {
        throw new Error('Unable to connect. Please check your internet connection.');
      }
      throw new Error('Unable to sign in. Please try again.');
    } finally {
      set({ isLoading: false });
    }
  },

  register: async (email, password) => {
    set({ isLoading: true });
    try {
      const { realApi } = await import('@/services/realApi');
      const response = await realApi.auth.register({ email, password });
      await Promise.all([
        setAccessToken(response.access_token),
        setRefreshToken(response.refresh_token),
      ]);
      // Wipe any stale cache from a previous session / user
      queryClient.clear();
      await resetSessionState();
      set({
        user: response.user,
        isAuthenticated: true,
      });
    } catch (err: any) {
      const status = err?.response?.status || err?.status;
      if (status === 401) {
        throw new Error('Invalid email or password. Please try again.');
      }
      if (status === 409) {
        throw new Error('An account with this email already exists.');
      }
      if (status === 400) {
        const detail = err?.response?.data?.detail;
        if (typeof detail === 'string') {
          throw new Error(detail);
        }
        throw new Error('Invalid email or password format.');
      }
      if (err?.message?.includes('Network request failed')) {
        throw new Error('Unable to connect. Please check your internet connection.');
      }
      throw new Error('Unable to sign up. Please try again.');
    } finally {
      set({ isLoading: false });
    }
  },

  logout: async () => {
    set({ isLoading: true });
    try {
      const { realApi } = await import('@/services/realApi');
      const refreshToken = await getRefreshToken();
      if (refreshToken) {
        await realApi.auth.logout({ refresh_token: refreshToken });
      }
    } catch {
    } finally {
      await clearTokens();
      // Wipe React Query cache so the next user never sees stale data
      queryClient.clear();
      // Reset local Zustand stores
      await resetSessionState();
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
      const { realApi } = await import('@/services/realApi');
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
        const profile = await realApi.user.getProfile();
        set({
          user: {
            id: profile.id,
            email: profile.email ?? '',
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
          const refresh = await realApi.auth.refresh({ refresh_token: refreshToken });
          await setAccessToken(refresh.access_token);

          const profile = await realApi.user.getProfile();
          set({
            user: {
              id: profile.id,
              email: profile.email ?? '',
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
