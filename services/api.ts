import axios, {
  AxiosError,
  AxiosHeaders,
  type InternalAxiosRequestConfig,
  type AxiosRequestHeaders,
} from 'axios';
import { useAuthStore } from '@/store/authStore';
import type { RefreshResponse } from '@/types/api';
import {
  clearTokens,
  getAccessToken,
  getRefreshToken,
  setAccessToken,
} from '@/services/tokenStorage';

export const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

let isRefreshing = false;
let refreshPromise: Promise<string | null> | null = null;

function hasRetried(config: InternalAxiosRequestConfig): boolean {
  return Boolean((config as InternalAxiosRequestConfig & { _retry?: boolean })._retry);
}

function markRetried(config: InternalAxiosRequestConfig): void {
  (config as InternalAxiosRequestConfig & { _retry?: boolean })._retry = true;
}

function withAuthHeader(headers: AxiosRequestHeaders | AxiosHeaders | undefined, token: string) {
  if (headers instanceof AxiosHeaders) {
    headers.set('Authorization', `Bearer ${token}`);
    return headers;
  }

  return {
    ...(headers || {}),
    Authorization: `Bearer ${token}`,
  } as AxiosRequestHeaders;
}

async function refreshAccessToken(): Promise<string | null> {
  const refreshToken = await getRefreshToken();

  if (!refreshToken) {
    return null;
  }

  try {
    const response = await axios.post<RefreshResponse>(`${API_BASE_URL}/auth/refresh`, {
      refresh_token: refreshToken,
    });

    const newAccessToken = response.data.access_token;
    await setAccessToken(newAccessToken);

    return newAccessToken;
  } catch {
    return null;
  }
}

api.interceptors.request.use(async (config) => {
  const token = await getAccessToken();

  if (token) {
    config.headers = withAuthHeader(config.headers, token);
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config;

    if (!originalRequest || error.response?.status !== 401 || hasRetried(originalRequest)) {
      return Promise.reject(error);
    }

    markRetried(originalRequest);

    if (!isRefreshing) {
      isRefreshing = true;
      refreshPromise = refreshAccessToken().finally(() => {
        isRefreshing = false;
        refreshPromise = null;
      });
    }

    // Capture the current promise before it can be nulled by the finally handler
    const pendingRefresh = refreshPromise;
    const newToken = await pendingRefresh;

    if (!newToken) {
      await clearTokens();
      await useAuthStore.getState().logout();
      return Promise.reject(error);
    }

    originalRequest.headers = withAuthHeader(originalRequest.headers, newToken);
    return api(originalRequest);
  }
);

export default api;
