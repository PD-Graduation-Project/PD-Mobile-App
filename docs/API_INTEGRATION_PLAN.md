# PD Detection App - API Integration Plan

## Table of Contents

1. [Executive Summary](#executive-summary)
2. [API Documentation Reference](#api-documentation-reference)
3. [Gap Analysis](#gap-analysis)
4. [Implementation Phases](#implementation-phases)
5. [Detailed Tasks](#detailed-tasks)
6. [File Structure Changes](#file-structure-changes)
7. [API Client Architecture](#api-client-architecture)
8. [Data Flow Diagrams](#data-flow-diagrams)
9. [Error Handling Strategy](#error-handling-strategy)
10. [Testing Strategy](#testing-strategy)

---

## Executive Summary

This document outlines the comprehensive integration plan for connecting the PD Detection Mobile App to the backend API. The integration will replace all mock/hardcoded functionality with real API calls, implement user authentication, enable ESP32 device management, and provide a complete user profile system.

**Current State**: App uses hardcoded scores, local AsyncStorage, no authentication
**Target State**: Full API integration with JWT auth, real ML scores, device pairing

---

## API Documentation Reference

All API endpoints follow these base conventions:

- **Base URL**: Configurable (e.g., `https://api.pddetection.com`)
- **Content-Type**: `application/json` unless specified
- **Authentication**: JWT Bearer tokens or API keys
- **Error Format**: `{"success": false, "error": "..."}` or `{"error": "..."}`

### Key Endpoints Summary

| Category | Endpoints                                                                                                                      |
| -------- | ------------------------------------------------------------------------------------------------------------------------------ |
| Auth     | `/api/auth/register`, `/api/auth/login`, `/api/auth/refresh`, `/api/auth/logout`                                               |
| Tests    | `/api/tests` (CRUD), `/api/tests/<id>/tremor`, `/api/tests/<id>/drawings`, `/api/tests/<id>/voice`, `/api/tests/<id>/complete` |
| ESP32    | `/api/esp32-devices/pair`, `/api/esp32/stream`                                                                                 |
| User     | `/api/user`, `/api/questionnaire`                                                                                              |

---

## Gap Analysis

### Current vs Required Functionality

| Feature             | Current Implementation | Required Implementation          |
| ------------------- | ---------------------- | -------------------------------- |
| **Authentication**  | None                   | JWT with refresh tokens          |
| **User Management** | None                   | Register, login, profile         |
| **Test Storage**    | Local AsyncStorage     | API-backed                       |
| **Test Scores**     | Hardcoded (78, 82, 85) | Real `ml_score` from API         |
| **Test History**    | Mock data fallback     | `GET /api/tests`                 |
| **Results Display** | Local/mock data        | `GET /api/tests/<id>`            |
| **Spiral Upload**   | Local image storage    | `POST /api/tests/<id>/drawings`  |
| **Voice Upload**    | Local audio storage    | `POST /api/tests/<id>/voice`     |
| **Tremor Data**     | Random mock data       | ESP32 or mobile sensor upload    |
| **Device Pairing**  | None                   | `/api/esp32-devices/pair`        |
| **Questionnaire**   | None                   | Q01-Q28 via `/api/questionnaire` |

### Technical Gaps

1. **No API Client**: Need centralized HTTP client with interceptors
2. **No Token Management**: Need secure storage and refresh logic
3. **No Auth State**: Need React Context for auth state
4. **No File Upload**: Need multipart/form-data support
5. **No SSE Support**: Need Server-Sent Events for ESP32 streaming

---

## Implementation Phases

### Phase 1: Foundation (Week 1)

**Goal**: Establish core infrastructure for API communication

- [ ] 1.1 Create API client service with interceptors
- [ ] 1.2 Implement secure token storage
- [ ] 1.3 Create Auth Context for state management
- [ ] 1.4 Add environment configuration
- [ ] 1.5 Set up error handling base

### Phase 2: Authentication (Week 1-2)

**Goal**: Implement user registration and login

- [ ] 2.1 Create Login screen (`app/login.tsx`)
- [ ] 2.2 Create Register screen (`app/register.tsx`)
- [ ] 2.3 Update navigation with auth stack
- [ ] 2.4 Add auth guards to protected routes
- [ ] 2.5 Implement token refresh logic

### Phase 3: Test Integration (Week 2-3)

**Goal**: Connect all three tests to API

- [ ] 3.1 Update Test Store with API fields
- [ ] 3.2 Implement test session creation
- [ ] 3.3 Integrate Spiral test uploads
- [ ] 3.4 Integrate Voice test uploads
- [ ] 3.5 Integrate Tremor test data upload
- [ ] 3.6 Implement test completion flow

### Phase 4: Results & History (Week 3)

**Goal**: Display real API data

- [ ] 4.1 Update Results screen to fetch from API
- [ ] 4.2 Update History screen with pagination
- [ ] 4.3 Implement real trend calculation
- [ ] 4.4 Remove all mock data fallbacks

### Phase 5: User Features (Week 4)

**Goal**: Complete user profile system

- [ ] 5.1 Create Profile screen
- [ ] 5.2 Create Questionnaire screen
- [ ] 5.3 Update Settings with real logout
- [ ] 5.4 Add demographics management

### Phase 6: ESP32 Integration (Week 4-5)

**Goal**: Device pairing and streaming

- [ ] 6.1 Create Device Management screen
- [ ] 6.2 Implement device pairing flow
- [ ] 6.3 Add SSE streaming for real-time data
- [ ] 6.4 Handle device connection status

### Phase 7: Polish (Week 5)

**Goal**: Clean up and finalize

- [ ] 7.1 Remove all mock code
- [ ] 7.2 Add loading states everywhere
- [ ] 7.3 Improve error messages
- [ ] 7.4 Add network offline handling
- [ ] 7.5 Comprehensive testing

---

## Detailed Tasks

### Phase 1: Foundation

#### 1.1 API Client Service

**File**: `services/api.ts`

```typescript
// Required functionality:
- Base URL configuration
- Automatic token injection
- Request interceptors
- Response interceptors (including 401 handling)
- Token refresh on 401
- Request retry logic
- Type-safe API methods
```

**Key Features**:

- Axios or Fetch-based client
- Configurable timeout (30s default)
- Request/response logging (dev only)
- Content-type handling for uploads

#### 1.2 Token Storage

**File**: `services/authStorage.ts`

```typescript
interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresAt: number; // Unix timestamp
}

// Methods needed:
- storeTokens(tokens: AuthTokens): Promise<void>
- getTokens(): Promise<AuthTokens | null>
- clearTokens(): Promise<void>
- isTokenExpired(): boolean
```

**Storage Option**: Use `expo-secure-store` for production, fallback to AsyncStorage for development

#### 1.3 Auth Context

**File**: `contexts/AuthContext.tsx`

```typescript
interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshToken: () => Promise<void>;
}
```

**Features**:

- Auto-refresh on app launch
- Persist auth state
- Protected route wrapper
- Logout from all devices option

---

### Phase 2: Authentication Screens

#### 2.1 Login Screen

**File**: `app/login.tsx`

**Features**:

- Email input with validation
- Password input with show/hide toggle
- "Remember me" checkbox (optional)
- Login button with loading state
- Error message display
- Link to register screen
- Keyboard-aware scrolling

**API Call**:

```typescript
POST / api / auth / login;
Body: {
  (email, password);
}
Response: {
  (access_token, refresh_token, user);
}
```

#### 2.2 Register Screen

**File**: `app/register.tsx`

**Features**:

- Email input with validation
- Password input with strength indicator
- Confirm password input
- Terms acceptance checkbox
- Register button with loading state
- Error handling (email exists, weak password)
- Link to login screen

**API Call**:

```typescript
POST / api / auth / register;
Body: {
  (email, password);
}
Response: {
  (access_token, refresh_token, user);
}
```

#### 2.3 Navigation Updates

**File**: `app/_layout.tsx`

**Changes**:

```typescript
// Add auth stack
<Stack.Screen name="login" />
<Stack.Screen name="register" />

// Add auth guard
useEffect(() => {
  if (!isAuthenticated && !isLoading) {
    router.replace('/login');
  }
}, [isAuthenticated, isLoading]);
```

---

### Phase 3: Test Integration

#### 3.1 Test Store Updates

**File**: `store/testsStore.ts`

**New Fields**:

```typescript
interface TestResult {
  id: number; // API test ID
  status: TestStatus;
  test_type: 'tremor' | 'drawing' | 'voice';
  device_source: 'mobile' | 'esp32';
  ml_score?: number; // Real ML score
  inputs?: TestInput[];
  created_at: string;
  completed_at?: string;
}
```

**New Methods**:

```typescript
- createTestSession(testType: string, device?: string): Promise<number>
- fetchTestResult(testId: number): Promise<TestResult>
- uploadTremorData(testId: number, data: IMUData): Promise<void>
- uploadDrawing(testId: number, image: string, hand: 'left' | 'right'): Promise<void>
- uploadVoice(testId: number, audioPath: string): Promise<void>
- completeTest(testId: number): Promise<number> // Returns ml_score
```

#### 3.2 Test Session Creation

**Flow**:

```
User selects test → Create API session → Store test ID → Start test flow
```

**API Call**:

```typescript
POST /api/tests
Body: { test_type: 'tremor' | 'drawing' | 'voice', device?: 'mobile' | 'esp32' }
Response: { id, status, device_source, config }
```

#### 3.3 Spiral Test Integration

**File**: `app/tests/spiral-test/camera.tsx`

**Changes**:

1. After capturing image, create API test session
2. On complete, upload to API

**API Calls**:

```typescript
// Upload left hand
POST /api/tests/{id}/drawings
Content-Type: multipart/form-data
Body: { spiral_left: image_file }

// Upload right hand
POST /api/tests/{id}/drawings
Body: { spiral_right: image_file }
```

**Note**: Both images required for completion

#### 3.4 Voice Test Integration

**File**: `app/tests/speech-test/recording.tsx`

**Changes**:

1. After recording, create API test session
2. Upload audio to API

**API Call**:

```typescript
POST /api/tests/{id}/voice
Content-Type: multipart/form-data
Body: { audio: audio_file }
```

#### 3.5 Tremor Test Integration

**File**: `app/tests/tremor-test/testing.tsx`

**Two Options**:

**Option A: ESP32 Device**

```typescript
// Connect to SSE stream
GET /api/esp32/stream
Headers: { 'X-Device-API-Key': deviceApiKey }
// Events: connected, test_started, heartbeat
```

**Option B: Mobile Sensors**

```typescript
POST /api/tests/{id}/tremor
Content-Type: application/json
Body: {
  subtest_id: "0",
  hand: "left",
  imu_data: { ax: [], ay: [], az: [], gx: [], gy: [], gz: [] }
}
```

#### 3.6 Complete Test Flow

**File**: Complete screens for each test

**API Call**:

```typescript
POST /api/tests/{id}/complete
Response: { status: 'completed', ml_score: 0.72, uploaded_count, expected_count }
```

**Actions**:

1. Call completion API
2. Extract `ml_score` from response
3. Update local store
4. Navigate to results

---

### Phase 4: Results & History

#### 4.1 Results Screen

**File**: `app/results.tsx`

**Changes**:

```typescript
// Fetch from API instead of local state
const testResult = await api.getTest(testId);

// Display real data
<RiskCard risk={testResult.risk} score={testResult.ml_score} />
<TestScore title="Spiral" score={testResult.spiralScore} />
<TestScore title="Voice" score={testResult.voiceScore} />
<TestScore title="Tremor" score={testResult.tremorScore} />
```

#### 4.2 History Screen

**File**: `app/history.tsx`

**API Call**:

```typescript
GET /api/tests?status=completed&page=1&per_page=20
Response: { tests: [], total, page, per_page, pages }
```

**Features**:

- Infinite scroll pagination
- Pull to refresh
- Filter by test type
- Sort by date (newest first)

#### 4.3 Trend Calculation

**Replace**:

```typescript
// OLD (mock)
const hasImproved = Math.random() > 0.5;

// NEW (real)
const history = await api.getTests({ status: 'completed', per_page: 30 });
const scores = history.tests.map((t) => t.ml_score);
const trend = calculateTrend(scores); // Linear regression
```

---

### Phase 5: User Features

#### 5.1 Profile Screen

**File**: `app/profile.tsx`

**API Calls**:

```typescript
GET /api/user
Response: { id, email, age, height, weight, gender, pd_appearance_in_kinship, ... }

PATCH /api/user
Body: { age: 35, height: 175, weight: 70, gender: 'male' }
```

#### 5.2 Questionnaire Screen

**File**: `app/questionnaire.tsx`

**API Calls**:

```typescript
GET /api/questionnaire
Response: { Q01: true, Q02: false, ... }

PATCH /api/questionnaire
Body: { Q01: true, Q05: false }
```

**UI**:

- 28 boolean questions
- Grouped by category
- Progress indicator
- Save button

#### 5.3 Settings Updates

**File**: `app/settings.tsx`

```typescript
// Real logout
const handleLogout = async () => {
  await api.post('/auth/logout', { refresh_token });
  await authStorage.clearTokens();
  router.replace('/login');
};

// Data sync
const handleSync = async () => {
  await api.syncLocalData();
};
```

---

### Phase 6: ESP32 Integration

#### 6.1 Device Management Screen

**File**: `app/devices.tsx`

**Features**:

- List paired devices
- Add new device (enter ID)
- Remove device
- Show connection status

**API Calls**:

```typescript
GET /api/esp32-devices
Response: [{ id, device_id, name, is_connected, last_seen_at }]

POST /api/esp32-devices/pair
Body: { device_id: 'ESP32-001234', name: 'My Sensor' }

DELETE /api/esp32-devices/{db_id}
```

#### 6.2 SSE Streaming

**Implementation**:

```typescript
const connectToDevice = (apiKey: string) => {
  const eventSource = new EventSource(`${API_BASE_URL}/api/esp32/stream`, {
    headers: { 'X-Device-API-Key': apiKey },
  });

  eventSource.onmessage = (event) => {
    const data = JSON.parse(event.data);
    switch (event.type) {
      case 'test_started':
        handleTestStarted(data);
        break;
      case 'heartbeat':
        updateDeviceStatus('online');
        break;
    }
  };

  return eventSource;
};
```

---

## File Structure Changes

### New Files to Create

```
services/
├── api.ts                  # Main API client
├── authStorage.ts          # Token management
└── types.ts                # API type definitions

contexts/
└── AuthContext.tsx         # Auth state provider

app/
├── login.tsx              # Login screen
├── register.tsx           # Registration screen
├── profile.tsx            # User profile
├── questionnaire.tsx     # Q01-Q28 questionnaire
└── devices.tsx            # ESP32 device management
```

### Files to Modify

```
app/
├── _layout.tsx            # Add auth stack + guards
├── home.tsx              # Check auth for user name
├── test-selection.tsx    # Use API test sessions
├── results.tsx           # Fetch from API
├── history.tsx           # Fetch from API
├── settings.tsx         # Real logout/sync

store/
└── testsStore.ts         # Add API integration

app/tests/
├── spiral-test/
│   ├── camera.tsx        # Upload to API
│   ├── preview.tsx       # Upload to API
│   └── complete.tsx      # Get real score
├── speech-test/
│   ├── recording.tsx     # Upload to API
│   └── complete.tsx      # Get real score
└── tremor-test/
    ├── testing.tsx       # Sensor data to API
    └── complete.tsx      # Get real score
```

---

## API Client Architecture

### Layer Overview

```
┌─────────────────────────────────────┐
│           UI Components             │
├─────────────────────────────────────┤
│         React Contexts              │
├─────────────────────────────────────┤
│     Custom Hooks (useApi)           │
├─────────────────────────────────────┤
│      Services (api.ts)              │
├─────────────────────────────────────┤
│   Axios Instance + Interceptors     │
├─────────────────────────────────────┤
│         HTTP Requests               │
└─────────────────────────────────────┘
```

### Core Service Structure

```typescript
// services/api.ts

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' },
});

// Request interceptor - add token
api.interceptors.request.use(async (config) => {
  const tokens = await authStorage.getTokens();
  if (tokens && !isTokenExpired(tokens)) {
    config.headers.Authorization = `Bearer ${tokens.accessToken}`;
  }
  return config;
});

// Response interceptor - handle 401
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      const refreshed = await refreshToken();
      if (refreshed) {
        return api.request(error.config);
      }
      // Redirect to login
    }
    return Promise.reject(error);
  }
);

// Typed API methods
export const authApi = {
  login: (email: string, password: string) => api.post('/api/auth/login', { email, password }),
  register: (email: string, password: string) =>
    api.post('/api/auth/register', { email, password }),
  logout: (refreshToken: string) => api.post('/api/auth/logout', { refresh_token: refreshToken }),
  refresh: (refreshToken: string) => api.post('/api/auth/refresh', { refresh_token: refreshToken }),
};

export const testsApi = {
  create: (testType: string, device?: string) =>
    api.post('/api/tests', { test_type: testType, device }),
  getAll: (params: TestListParams) => api.get('/api/tests', { params }),
  getById: (id: number) => api.get(`/api/tests/${id}`),
  uploadTremor: (id: number, data: TremorData) => api.post(`/api/tests/${id}/tremor`, data),
  uploadDrawing: (id: number, formData: FormData) =>
    api.post(`/api/tests/${id}/drawings`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  uploadVoice: (id: number, formData: FormData) =>
    api.post(`/api/tests/${id}/voice`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  complete: (id: number) => api.post(`/api/tests/${id}/complete`),
};

export const userApi = {
  get: () => api.get('/api/user'),
  update: (data: UserDemographics) => api.patch('/api/user', data),
  getQuestionnaire: () => api.get('/api/questionnaire'),
  updateQuestionnaire: (data: QuestionnaireData) => api.patch('/api/questionnaire', data),
};

export const deviceApi = {
  list: () => api.get('/api/esp32-devices'),
  pair: (deviceId: string, name?: string) =>
    api.post('/api/esp32-devices/pair', { device_id: deviceId, name }),
  unpair: (dbId: number) => api.delete(`/api/esp32-devices/${dbId}`),
};
```

---

## Data Flow Diagrams

### Authentication Flow

```
┌──────────┐    ┌──────────┐    ┌──────────┐
│  Login   │───▶│   API    │───▶│  Store   │
│  Screen  │    │  Client  │    │  Tokens  │
└──────────┘    └──────────┘    └──────────┘
       │                               │
       ▼                               ▼
┌──────────┐                   ┌──────────┐
│  Error   │                   │ Async    │
│  Message │                   │ Storage  │
└──────────┘                   └──────────┘
```

### Test Completion Flow

```
┌────────────┐     ┌────────────┐     ┌────────────┐
│  Complete  │────▶│ Create API │────▶│  Store     │
│  Test      │     │  Session   │     │  Test ID   │
└────────────┘     └────────────┘     └────────────┘
       │                                   │
       ▼                                   ▼
┌────────────┐                     ┌────────────┐
│   Upload   │────▶ (repeat for     │   Next     │
│   Data     │      all inputs)    │   Step     │
└────────────┘                     └────────────┘
       │
       ▼
┌────────────┐     ┌────────────┐     ┌────────────┐
│  Complete  │────▶│   Run ML    │────▶│  Return    │
│  API Call │     │   Model     │     │  Score     │
└────────────┘     └────────────┘     └────────────┘
       │
       ▼
┌────────────┐
│   Display  │
│  Results   │
└────────────┘
```

---

## Error Handling Strategy

### Error Categories

| Category         | Handling                                 |
| ---------------- | ---------------------------------------- |
| Network Error    | Show retry button, offline indicator     |
| 401 Unauthorized | Attempt token refresh, redirect to login |
| 403 Forbidden    | Show permission error, log out           |
| 400 Bad Request  | Show specific error message              |
| 500 Server Error | Show generic error, log for debugging    |
| Timeout          | Show retry option                        |

### User-Facing Error Messages

```typescript
const errorMessages = {
  NETWORK_ERROR: 'Unable to connect. Please check your internet connection.',
  SESSION_EXPIRED: 'Your session has expired. Please log in again.',
  INVALID_CREDENTIALS: 'Invalid email or password.',
  EMAIL_EXISTS: 'An account with this email already exists.',
  WEAK_PASSWORD: 'Password must be at least 8 characters.',
  UPLOAD_FAILED: 'Failed to upload. Please try again.',
  SERVER_ERROR: 'Something went wrong. Please try again later.',
};
```

### Implementation

```typescript
// Example error handling in API service
const handleError = (error: AxiosError) => {
  if (!error.response) {
    // Network error
    throw new Error(errorMessages.NETWORK_ERROR);
  }

  switch (error.response.status) {
    case 401:
      return handle401(error);
    case 400:
      return handle400(error.response.data);
    case 500:
      throw new Error(errorMessages.SERVER_ERROR);
    default:
      throw new Error(errorMessages.SERVER_ERROR);
  }
};
```

---

## Testing Strategy

### Unit Tests

- **API Client**: Request/response handling, token refresh
- **Auth Context**: Login/logout state changes
- **Store**: State mutations
- **Utility Functions**: Data transformations

### Integration Tests

- **Auth Flow**: Login → Home → Logout
- **Test Flow**: Start test → Complete → View results
- **Error Handling**: Network errors, invalid tokens

### E2E Tests (Optional)

- Complete user journey
- Device pairing flow

### Test Coverage Targets

| Area         | Target |
| ------------ | ------ |
| API Client   | 90%    |
| Auth Context | 80%    |
| Store        | 70%    |
| Components   | 60%    |

---

## Environment Configuration

### Development

```env
API_BASE_URL=http://localhost:8000
API_TIMEOUT=30000
```

### Production

```env
API_BASE_URL=https://api.pddetection.com
API_TIMEOUT=30000
```

### Implementation

```typescript
// config/index.ts
const config = {
  development: {
    baseUrl: process.env.API_BASE_URL || 'http://localhost:8000',
    timeout: 30000,
  },
  production: {
    baseUrl: 'https://api.pddetection.com',
    timeout: 30000,
  },
};

export default __DEV__ ? config.development : config.production;
```

---

## Rollback Plan

If API integration fails or needs to be rolled back:

1. **Keep Mock Flags**: Maintain `USE_MOCK_DATA` environment variable
2. **Feature Flags**: Use Zustand flags to toggle API/mock
3. **Gradual Rollout**: Deploy to small user subset first
4. **Monitoring**: Track API error rates in analytics

---

## Future Enhancements

After initial integration:

1. **Offline Mode**: Cache tests locally, sync when online
2. **Push Notifications**: Remind users to take tests
3. **Data Export**: Export history as CSV/PDF
4. **Multi-language**: i18n support
5. **Dark Mode**: Complete theme support

---

## Dependencies to Add

```json
{
  "dependencies": {
    "axios": "^1.6.0",
    "expo-secure-store": "~15.0.0",
    "event-source-polyfill": "^1.0.31"
  },
  "devDependencies": {
    "@types/event-source-polyfill": "^1.0.5"
  }
}
```

---

_Document Version: 1.0_
_Last Updated: February 2026_
_Status: Ready for Implementation_
