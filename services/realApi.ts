import api from './api';
import type {
  AuthResponse,
  CompleteTestResponse,
  CreateTestRequest,
  DrawingsUploadResponse,
  ESP32Device,
  GroupListParams,
  GroupListResponse,
  LoginRequest,
  LogoutRequest,
  PairDeviceRequest,
  QuestionnaireResponse,
  QuestionnaireUpdateRequest,
  QuestionnaireUpdateResponse,
  RefreshRequest,
  RefreshResponse,
  ResetTestResponse,
  StartTestResponse,
  Session,
  SessionsResponse,
  TestGroup,
  TestInput,
  TestListParams,
  TestListResponse,
  TestSession,
  TremorUploadRequest,
  TremorUploadResponse,
  UpdateUserRequest,
  User,
  VoiceUploadResponse,
} from '@/types/api';

export const realApi = {
  auth: {
    async login(data: LoginRequest): Promise<AuthResponse> {
      const res = await api.post<AuthResponse>('/auth/login', data);
      return res.data;
    },

    async register(data: { email: string; password: string }): Promise<AuthResponse> {
      const res = await api.post<AuthResponse>('/auth/register', data);
      return res.data;
    },

    async refresh(data: RefreshRequest): Promise<RefreshResponse> {
      const res = await api.post<RefreshResponse>('/auth/refresh', data);
      return res.data;
    },

    async logout(data: LogoutRequest): Promise<void> {
      await api.post('/auth/logout', data);
    },

    async logoutAll(): Promise<void> {
      await api.post('/auth/logout-all');
    },

    async sessions(): Promise<Session[]> {
      const res = await api.get<SessionsResponse>('/auth/sessions');
      return res.data.sessions;
    },
  },

  user: {
    async getProfile(): Promise<User> {
      const res = await api.get<{ success: true; data: User }>('/user/');
      return res.data.data;
    },

    async updateProfile(data: UpdateUserRequest): Promise<User> {
      const res = await api.patch<{ success: true; data: User }>('/user/', data);
      return res.data.data;
    },

    async reset(): Promise<void> {
      await api.post('/user/reset');
    },

    async deleteAccount(): Promise<void> {
      await api.delete('/user/');
    },
  },

  questionnaire: {
    async get(): Promise<QuestionnaireResponse> {
      const res = await api.get<QuestionnaireResponse>('/questionnaire/');
      return res.data;
    },

    async update(data: QuestionnaireUpdateRequest): Promise<QuestionnaireUpdateResponse> {
      const res = await api.patch<QuestionnaireUpdateResponse>('/questionnaire/', data);
      return res.data;
    },
  },

  tests: {
    async list(params?: TestListParams): Promise<TestListResponse> {
      const res = await api.get<TestListResponse>('/tests', { params });
      return res.data;
    },

    async get(testId: number | string): Promise<TestSession> {
      const res = await api.get<{ success: true; data: TestSession }>(`/tests/${testId}`);
      return res.data.data;
    },

    async create(data: CreateTestRequest): Promise<TestSession> {
      const res = await api.post<{ success: true; data: TestSession }>('/tests', data);
      return res.data.data;
    },

    async uploadTremorData(
      testId: number | string,
      data: TremorUploadRequest
    ): Promise<TremorUploadResponse['data']> {
      const res = await api.post<TremorUploadResponse>(`/tests/${testId}/tremor`, data);
      return res.data.data;
    },

    async uploadTremorFile(
      testId: number | string,
      file: FormData
    ): Promise<TremorUploadResponse['data']> {
      const res = await api.post<TremorUploadResponse>(`/tests/${testId}/tremor`, file, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return res.data.data;
    },

    async uploadDrawings(
      testId: number | string,
      form: FormData
    ): Promise<DrawingsUploadResponse['data']> {
      const res = await api.post<DrawingsUploadResponse>(`/tests/${testId}/drawings`, form, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return res.data.data;
    },

    async uploadVoice(
      testId: number | string,
      form: FormData
    ): Promise<VoiceUploadResponse['data']> {
      const res = await api.post<VoiceUploadResponse>(`/tests/${testId}/voice`, form, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return res.data.data;
    },

    async complete(testId: number | string): Promise<CompleteTestResponse> {
      const res = await api.post<CompleteTestResponse>(`/tests/${testId}/complete`);
      return res.data;
    },

    async reset(
      testId: number | string,
      config?: { subtest?: Record<number, boolean> }
    ): Promise<ResetTestResponse> {
      const res = await api.post<ResetTestResponse>(`/tests/${testId}/reset`, config);
      return res.data;
    },

    async start(testId: number | string): Promise<StartTestResponse> {
      const res = await api.post<StartTestResponse>(`/tests/${testId}/start`);
      return res.data;
    },
  },

  groups: {
    async create(): Promise<TestGroup> {
      const res = await api.post<{ success: true; data: TestGroup }>('/groups');
      return res.data.data;
    },

    async list(params?: GroupListParams): Promise<GroupListResponse> {
      const res = await api.get<GroupListResponse>('/groups', { params });

      return res.data;
    },

    async get(groupId: number | string): Promise<TestGroup> {
      const res = await api.get<{ success?: boolean; data?: TestGroup; error?: string }>(
        `/groups/${groupId}`
      );

      const payload = res.data as { data?: TestGroup; error?: string };

      if (!payload?.data) {
        throw new Error(payload?.error ?? `Invalid group response for group ${groupId}`);
      }

      return payload.data;
    },
  },

  devices: {
    async list(): Promise<ESP32Device[]> {
      const res = await api.get<{ success: true; data: ESP32Device[] }>('/esp32-devices');
      return res.data.data;
    },

    async pair(data: PairDeviceRequest): Promise<ESP32Device> {
      const res = await api.post<{ success: true; data: ESP32Device }>('/esp32-devices/pair', data);
      return res.data.data;
    },

    async unpair(deviceId: number | string): Promise<void> {
      await api.delete(`/esp32-devices/${deviceId}`);
    },
  },
};
