// @ts-nocheck — mock data uses string IDs and old field names; not used in production
import type {
  AuthResponse,
  CompleteTestResponse,
  CreateTestRequest,
  ESP32Device,
  LoginRequest,
  LogoutRequest,
  PairDeviceRequest,
  QuestionnaireData,
  RefreshRequest,
  RefreshResponse,
  RegisterRequest,
  Session,
  TestInput,
  TestListParams,
  TestListResponse,
  TestSession,
  TremorUploadRequest,
  UpdateUserRequest,
  User,
} from '@/types/api';

const MOCK_USER: User = {
  id: '1',
  email: 'test@example.com',
  age: 45,
  height: 175,
  weight: 80,
  gender: 'male',
  pd_appearance_in_kinship: false,
  pd_appearance_in_first_grade_kinship: false,
};

const MOCK_TOKENS = {
  access_token: 'mock_access_token',
  refresh_token: 'mock_refresh_token',
  token_type: 'Bearer',
  expires_in: 3600,
} as const;

let activeUser: User = { ...MOCK_USER };

let mockTestSessions: TestSession[] = [
  {
    id: 'test_1',
    user_id: '1',
    test_type: 'tremor',
    status: 'completed',
    device_source: 'esp32',
    config: {
      0: true,
      1: true,
      2: true,
      3: true,
      4: true,
      5: true,
      6: true,
      7: true,
      8: true,
      9: true,
      10: true,
    },
    created_at: '2026-02-22T10:00:00.000Z',
    completed_at: '2026-02-22T10:13:00.000Z',
    ml_score: 81.4,
    ml_status: 'completed',
    ml_job_id: null,
    inputs: [
      {
        id: 'input_1',
        input_type: 'imu',
        file_path: '/mock/tests/test_1/imu_step_3_right.json',
        mime_type: 'application/json',
        file_size: 36_250,
        created_at: '2026-02-22T10:07:00.000Z',
        expires_at: '2027-02-22T10:07:00.000Z',
        subtest: 3,
        hand: 'right',
      },
    ],
  },
  {
    id: 'test_2',
    user_id: '1',
    test_type: 'drawing',
    status: 'completed',
    device_source: 'mobile',
    config: null,
    created_at: '2026-02-25T15:20:00.000Z',
    completed_at: '2026-02-25T15:25:00.000Z',
    ml_score: 73.1,
    ml_status: 'completed',
    ml_job_id: null,
    inputs: [
      {
        id: 'input_2',
        input_type: 'image',
        file_path: '/mock/tests/test_2/spiral.png',
        mime_type: 'image/png',
        file_size: 184_552,
        created_at: '2026-02-25T15:24:20.000Z',
        expires_at: '2027-02-25T15:24:20.000Z',
      },
    ],
  },
  {
    id: 'test_3',
    user_id: '1',
    test_type: 'voice',
    status: 'completed',
    device_source: 'mobile',
    config: null,
    created_at: '2026-03-01T08:45:00.000Z',
    completed_at: '2026-03-01T08:47:00.000Z',
    ml_score: 67.9,
    ml_status: 'completed',
    ml_job_id: null,
    inputs: [
      {
        id: 'input_3',
        input_type: 'audio',
        file_path: '/mock/tests/test_3/voice.m4a',
        mime_type: 'audio/mp4',
        file_size: 96_002,
        created_at: '2026-03-01T08:46:50.000Z',
        expires_at: '2027-03-01T08:46:50.000Z',
      },
    ],
  },
];

let mockDevices: ESP32Device[] = [
  {
    id: 'dev_1',
    device_id: 'ESP32_PD_001',
    name: 'Clinic Tremor Sensor A',
    is_connected: true,
    last_seen_at: '2026-03-06T17:12:00.000Z',
    created_at: '2026-01-18T09:00:00.000Z',
  },
  {
    id: 'dev_2',
    device_id: 'ESP32_PD_002',
    name: 'Home Tremor Sensor',
    is_connected: false,
    last_seen_at: '2026-02-28T12:30:00.000Z',
    created_at: '2026-02-10T14:30:00.000Z',
  },
];

const mockSessions: Session[] = [
  {
    device_info: 'Pixel 7 / Android 15',
    ip: '192.168.1.15',
    expiry: '2026-03-08T12:00:00.000Z',
  },
  {
    device_info: 'iPhone 14 / iOS 18',
    ip: '10.0.0.24',
    expiry: '2026-03-09T09:30:00.000Z',
  },
];

function randomDelay(): number {
  return Math.floor(Math.random() * 501) + 300;
}

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function withDelay<T>(value: T): Promise<T> {
  await wait(randomDelay());
  return value;
}

function nowIso(): string {
  return new Date().toISOString();
}

function ensureTestExists(testId: string): TestSession {
  const test = mockTestSessions.find((item) => item.id === testId);
  if (!test) {
    throw new Error('Test session not found');
  }
  return test;
}

export const mockApi = {
  auth: {
    async login(data: LoginRequest): Promise<AuthResponse> {
      activeUser = { ...activeUser, email: data.email || MOCK_USER.email };

      return withDelay({
        message: 'Login successful',
        ...MOCK_TOKENS,
        user: {
          id: activeUser.id,
          email: activeUser.email,
        },
      });
    },

    async register(data: RegisterRequest): Promise<AuthResponse> {
      activeUser = { ...activeUser, email: data.email || activeUser.email };

      return withDelay({
        message: 'Registration successful',
        ...MOCK_TOKENS,
        user: {
          id: activeUser.id,
          email: activeUser.email,
        },
      });
    },

    async refresh(_data: RefreshRequest): Promise<RefreshResponse> {
      return withDelay({
        access_token: `${MOCK_TOKENS.access_token}_${Date.now()}`,
        token_type: MOCK_TOKENS.token_type,
        expires_in: MOCK_TOKENS.expires_in,
      });
    },

    async logout(_data: LogoutRequest): Promise<void> {
      await withDelay(undefined);
    },

    async sessions(): Promise<Session[]> {
      return withDelay([...mockSessions]);
    },
  },

  user: {
    async getProfile(): Promise<User> {
      return withDelay({ ...activeUser });
    },

    async updateProfile(data: UpdateUserRequest): Promise<User> {
      activeUser = {
        ...activeUser,
        ...data,
      };

      return withDelay({ ...activeUser });
    },

    async submitQuestionnaire(_data: QuestionnaireData): Promise<{ message: string }> {
      return withDelay({ message: 'Questionnaire submitted successfully' });
    },
  },

  tests: {
    async list(params?: TestListParams): Promise<TestListResponse> {
      const page = params?.page ?? 1;
      const perPage = params?.per_page ?? 20;

      const filtered = mockTestSessions.filter((test) => {
        if (params?.test_type && test.test_type !== params.test_type) {
          return false;
        }

        if (params?.status && test.status !== params.status) {
          return false;
        }

        return true;
      });

      const total = filtered.length;
      const pages = Math.max(1, Math.ceil(total / perPage));
      const start = (page - 1) * perPage;
      const end = start + perPage;

      return withDelay({
        success: true,
        data: {
          tests: filtered.slice(start, end),
          total,
          page,
          per_page: perPage,
          pages,
        },
      });
    },

    async get(testId: string): Promise<TestSession> {
      return withDelay({ ...ensureTestExists(testId) });
    },

    async create(data: CreateTestRequest): Promise<TestSession> {
      const newTest: TestSession = {
        id: `test_${Date.now()}`,
        user_id: activeUser.id,
        test_type: data.test_type,
        status: 'pending',
        device_source: data.device ? 'esp32' : 'mobile',
        config: data.config ?? null,
        created_at: nowIso(),
        completed_at: null,
        ml_score: null,
        inputs: [],
      };

      mockTestSessions = [newTest, ...mockTestSessions];
      return withDelay({ ...newTest });
    },

    async uploadFile(testId: string, _file: FormData): Promise<TestInput> {
      const test = ensureTestExists(testId);

      const input: TestInput = {
        id: `input_${Date.now()}`,
        input_type: 'file',
        file_path: `/mock/tests/${testId}/uploaded_file.bin`,
        mime_type: 'application/octet-stream',
        file_size: 245_760,
        created_at: nowIso(),
        expires_at: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(),
      };

      test.inputs = [...test.inputs, input];
      test.status = 'in_progress';

      return withDelay({ ...input });
    },

    async uploadTremorData(testId: string, data: TremorUploadRequest): Promise<TestInput> {
      const test = ensureTestExists(testId);

      const input: TestInput = {
        id: `input_${Date.now()}`,
        input_type: 'imu',
        file_path: `/mock/tests/${testId}/imu_${data.subtest_id}_${data.hand}.json`,
        mime_type: 'application/json',
        file_size: 48_128,
        created_at: nowIso(),
        expires_at: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(),
        subtest: data.subtest_id,
        hand: data.hand,
      };

      test.inputs = [...test.inputs, input];
      test.status = 'in_progress';

      return withDelay({ ...input });
    },

    async complete(testId: string): Promise<CompleteTestResponse> {
      const test = ensureTestExists(testId);

      const uploadedCount = test.inputs.length;
      const expectedCount = test.test_type === 'tremor' ? 22 : 1;
      const nextScore = Number((60 + Math.random() * 35).toFixed(1));

      test.status = 'completed';
      test.completed_at = nowIso();
      test.ml_score = nextScore;

      return withDelay({
        success: true,
        data: {
          message: 'Test completed successfully',
          status: test.status,
          ml_score: test.ml_score,
          uploaded_count: uploadedCount,
          expected_count: expectedCount,
          missing: [],
        },
      });
    },

    async reset(
      testId: string,
      config?: { subtest?: Record<number, boolean> }
    ): Promise<ResetTestResponse> {
      const test = ensureTestExists(testId);
      test.status = 'pending';
      if (config?.subtest) {
        test.config = { subtest: config.subtest };
      }
      return withDelay({ success: true, data: { message: 'Test reset successfully' } });
    },

    async delete(testId: string): Promise<void> {
      mockTestSessions = mockTestSessions.filter((item) => item.id !== testId);
      await withDelay(undefined);
    },
  },

  devices: {
    async list(): Promise<ESP32Device[]> {
      return withDelay(mockDevices.map((device) => ({ ...device })));
    },

    async pair(data: PairDeviceRequest): Promise<ESP32Device> {
      const existing = mockDevices.find((device) => device.device_id === data.device_id);

      if (existing) {
        existing.is_connected = true;
        existing.last_seen_at = nowIso();
        if (data.name) {
          existing.name = data.name;
        }

        return withDelay({ ...existing });
      }

      const paired: ESP32Device = {
        id: `dev_${Date.now()}`,
        device_id: data.device_id,
        name: data.name ?? `ESP32 ${data.device_id}`,
        is_connected: true,
        last_seen_at: nowIso(),
        created_at: nowIso(),
      };

      mockDevices = [paired, ...mockDevices];
      return withDelay({ ...paired });
    },

    async unpair(deviceId: string): Promise<void> {
      mockDevices = mockDevices.filter((device) => device.id !== deviceId);
      await withDelay(undefined);
    },
  },
};
