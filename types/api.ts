export type ISODateString = string;

export type ID = string;

export type StoreTestStatus = 'not-started' | 'in-progress' | 'completed';

export type TestType = 'tremor' | 'drawing' | 'voice';

export type TestStatus = 'pending' | 'in_progress' | 'completed' | 'failed';

export type DeviceSource = 'mobile' | 'esp32';

export type TestHand = 'left' | 'right';

export type TestInputType = 'imu' | 'image' | 'audio' | 'file';

export type TremorStep = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;

export type TremorConfig = Record<TremorStep, boolean>;

export interface QuestionnaireData {
  Q01: boolean;
  Q02: boolean;
  Q03: boolean;
  Q04: boolean;
  Q05: boolean;
  Q06: boolean;
  Q07: boolean;
  Q08: boolean;
  Q09: boolean;
  Q10: boolean;
  Q11: boolean;
  Q12: boolean;
  Q13: boolean;
  Q14: boolean;
  Q15: boolean;
  Q16: boolean;
  Q17: boolean;
  Q18: boolean;
  Q19: boolean;
  Q20: boolean;
  Q21: boolean;
  Q22: boolean;
  Q23: boolean;
  Q24: boolean;
  Q25: boolean;
  Q26: boolean;
  Q27: boolean;
  Q28: boolean;
}

export type Gender = 'male' | 'female' | 'other' | 'prefer_not_to_say';

export interface User {
  id: ID;
  email: string;
  age?: number | null;
  height?: number | null;
  weight?: number | null;
  gender?: Gender | null;
  pd_appearance_in_kinship?: boolean | null;
  pd_appearance_in_first_grade_kinship?: boolean | null;
}

export type UpdateUserRequest = Partial<
  Pick<
    User,
    | 'age'
    | 'height'
    | 'weight'
    | 'gender'
    | 'pd_appearance_in_kinship'
    | 'pd_appearance_in_first_grade_kinship'
  >
>;

export interface TestInput {
  id: ID;
  input_type: TestInputType;
  file_path: string;
  mime_type: string;
  file_size: number;
  created_at: ISODateString;
  expires_at: ISODateString;
  subtest?: TremorStep;
  hand?: TestHand;
}

export interface TestSession {
  id: ID;
  user_id: ID;
  test_type: TestType;
  status: TestStatus;
  device_source: DeviceSource;
  config: TremorConfig | Record<string, unknown> | null;
  created_at: ISODateString;
  completed_at: ISODateString | null;
  ml_score: number | null;
  inputs: TestInput[];
}

export type Test = TestSession;

// API response wrappers

export interface ApiSuccess<T> {
  success: true;
  data: T;
}

export type ApiError = { success: false; error: string } | { error: string };

export interface PaginatedResponse<T> {
  success: true;
  data: {
    items: T[];
    total: number;
    page: number;
    per_page: number;
    pages: number;
  };
}

// Auth endpoint types

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
}

export interface AuthUser {
  id: ID;
  email: string;
}

export interface AuthResponse {
  message: string;
  access_token: string;
  refresh_token: string;
  token_type: string;
  expires_in: number;
  user: AuthUser;
}

export interface RefreshRequest {
  refresh_token: string;
}

export interface RefreshResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
}

export interface LogoutRequest {
  refresh_token: string;
}

export interface Session {
  device_info: string;
  ip: string;
  expiry: ISODateString;
}

// Test endpoint types

export interface CreateTestRequest {
  test_type: TestType;
  device?: string;
  config?: TremorConfig;
}

export interface TestListParams {
  test_type?: TestType;
  status?: TestStatus;
  page?: number;
  per_page?: number;
}

export interface TestListResponse {
  success: true;
  data: {
    tests: TestSession[];
    total: number;
    page: number;
    per_page: number;
    pages: number;
  };
}

export type TestResponse = ApiSuccess<TestSession>;

export interface ImuAxisData {
  ax: number[];
  ay: number[];
  az: number[];
  gx: number[];
  gy: number[];
  gz: number[];
}

export interface TremorUploadRequest {
  subtest_id: TremorStep;
  hand: TestHand;
  imu_data: ImuAxisData;
}

export interface MissingTremorInput {
  subtest: TremorStep;
  hand: TestHand;
}

export interface CompleteTestResponse {
  success: true;
  data: {
    message: string;
    status: TestStatus;
    ml_score: number | null;
    uploaded_count: number;
    expected_count: number;
    missing: MissingTremorInput[];
  };
}

// ESP32 device types

export interface PairDeviceRequest {
  device_id: string;
  name?: string;
}

export interface ESP32Device {
  id: ID;
  device_id: string;
  name: string;
  is_connected: boolean;
  last_seen_at?: ISODateString | null;
  created_at: ISODateString;
}

export type Device = ESP32Device;
