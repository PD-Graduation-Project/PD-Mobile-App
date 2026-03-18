export type ISODateString = string;

export type ID = number;

export type StoreTestStatus = 'not-started' | 'in-progress' | 'completed';

export type TestType = 'tremor' | 'drawing' | 'voice';

export type TestStatus = 'pending' | 'in_progress' | 'completed' | 'failed';

export type DeviceSource = 'mobile' | 'esp32';

export type TestHand = 'left' | 'right' | 'l' | 'r';

export type TestInputType =
  | 'imu'
  | 'image'
  | 'audio'
  | 'file'
  | 'tremor_gyro'
  | 'drawing_spiral'
  | 'voice_recording';

export type TremorStep = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;

// Backend sends config keys as string "0"–"10"
export type TremorConfigKey = '0' | '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '10';
export type TremorConfig = Partial<Record<TremorConfigKey, boolean>>;

// Questionnaire — Q01 through Q28, values boolean or null (null = unanswered)
export type QuestionnaireKey =
  | 'Q01'
  | 'Q02'
  | 'Q03'
  | 'Q04'
  | 'Q05'
  | 'Q06'
  | 'Q07'
  | 'Q08'
  | 'Q09'
  | 'Q10'
  | 'Q11'
  | 'Q12'
  | 'Q13'
  | 'Q14'
  | 'Q15'
  | 'Q16'
  | 'Q17'
  | 'Q18'
  | 'Q19'
  | 'Q20'
  | 'Q21'
  | 'Q22'
  | 'Q23'
  | 'Q24'
  | 'Q25'
  | 'Q26'
  | 'Q27'
  | 'Q28';

export type QuestionnaireData = Record<QuestionnaireKey, boolean | null>;

// Partial update — only send the keys you want to change
export type QuestionnaireUpdateRequest = Partial<Record<QuestionnaireKey, boolean | null>>;

export interface QuestionnaireResponse {
  success: true;
  data: QuestionnaireData;
}

export interface QuestionnaireUpdateResponse {
  success: true;
  updated: QuestionnaireKey[];
}

export type Gender = 'male' | 'female' | 'other' | 'prefer_not_to_say';

export interface User {
  id: ID;
  email?: string;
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
  mime_type?: string;
  file_size?: number;
  created_at: ISODateString;
  expires_at?: ISODateString;
  subtest?: string;
  hand?: TestHand;
}

export type GroupStatus = 'pending' | 'in_progress' | 'completed';

export type MLStatus = 'pending' | 'processing' | 'completed' | 'failed' | null;

export interface TestGroup {
  id: ID;
  user_id: ID;
  status: GroupStatus;
  overall_score: number | null;
  ml_status: MLStatus;
  ml_job_id: string | null;
  created_at: ISODateString;
  completed_at: ISODateString | null;
  tests: TestSession[];
}

export interface TestSession {
  id: ID;
  user_id: ID;
  group_id: ID | null;
  test_type: TestType;
  status: TestStatus;
  device_source: DeviceSource;
  config: TremorConfig | Record<string, unknown> | null;
  created_at: ISODateString;
  completed_at: ISODateString | null;
  ml_score: number | null;
  ml_status: MLStatus;
  ml_job_id: string | null;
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
  created_at?: ISODateString;
  age?: number | null;
  height?: number | null;
  weight?: number | null;
  gender?: Gender | null;
  pd_appearance_in_kinship?: boolean | null;
  pd_appearance_in_first_grade_kinship?: boolean | null;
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
  id: ID;
  device_info: string;
  ip_address: string;
  created_at: ISODateString;
  expires_at: ISODateString;
}

export interface SessionsResponse {
  sessions: Session[];
}

// Test endpoint types

export interface CreateTestRequest {
  group_id: ID;
  test_type: TestType;
  device?: 'mobile' | 'esp32';
  config?: TremorConfig;
}

export interface TestListParams {
  test_type?: TestType;
  status?: TestStatus;
  group_id?: ID;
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
  hand: 'left' | 'right' | 'l' | 'r';
  imu_data: ImuAxisData;
}

export interface TremorUploadResponse {
  success: true;
  data: {
    id: ID;
    input_type: 'tremor_gyro';
    subtest: string;
    hand: string;
    file_path: string;
  };
}

export interface DrawingsUploadResponse {
  success: true;
  data: {
    inputs: Array<{
      id: ID;
      input_type: 'drawing_spiral';
      hand: string;
      file_path: string;
    }>;
  };
}

export interface VoiceUploadResponse {
  success: true;
  data: {
    id: ID;
    input_type: 'voice_recording';
    file_path: string;
  };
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
    ml_status: MLStatus;
    ml_score: number | null;
    ml_job_id: string | null;
    uploaded_count: number;
    expected_count: number;
    missing: MissingTremorInput[];
    group_completed: boolean;
    group_overall_score: number | null;
  };
}

export interface ResetTestResponse {
  success: true;
  data: {
    message: string;
    status: 'pending';
  };
}

export interface StartTestResponse {
  success: true;
  data: {
    message: string;
  };
}

// Group endpoint types

export interface GroupListParams {
  status?: GroupStatus;
  page?: number;
  per_page?: number;
}

export interface GroupListResponse {
  success: true;
  data: {
    groups: TestGroup[];
    total: number;
    page: number;
    per_page: number;
    pages: number;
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
