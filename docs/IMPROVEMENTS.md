# Current Setup Improvements

This document outlines improvements that should be made to the existing codebase, separate from the API integration plan.

## Table of Contents

1. [TypeScript Fixes](#typescript-fixes)
2. [Code Quality](#code-quality)
3. [UI/UX Improvements](#uiux-improvements)
4. [State Management](#state-management)
5. [Performance](#performance)
6. [Security](#security)
7. [Testing](#testing)

---

## TypeScript Fixes

### 1. Fix testsStore.ts Type Error

**Location**: `store/testsStore.ts:120`

**Issue**: TypeScript error in `completeTest` function where the status type is inferred as `string` instead of `TestStatus`.

**Current (broken)**:

```typescript
completeTest: (testId, data = {}) => {
  set((state) => ({
    tests: {
      ...state.tests,
      [testId]: {
        ...state.tests[testId],
        ...data,
        status: 'completed',  // ← TypeScript infers string
        completedAt: new Date().toISOString(),
      },
    },
  }));
},
```

**Fix**:

```typescript
completeTest: (testId, data = {}) => {
  set((state) => ({
    tests: {
      ...state.tests,
      [testId]: {
        ...state.tests[testId],
        ...data,
        status: 'completed' as TestStatus,  // ← Explicit cast
        completedAt: new Date().toISOString(),
      },
    },
  }));
},
```

### 2. Add Missing Types

**Missing types to add**:

- Error types for API responses
- Form data types for uploads
- Device types for ESP32
- Questionnaire types

---

## Code Quality

### 1. Remove Magic Numbers

**Issue**: Hardcoded values throughout the codebase

**Examples to fix**:

```typescript
// Bad
const timer = setTimeout(() => { ... }, 2000);
const score = 85;

// Good
const SPLASH_DURATION = 2000;
const DEFAULT_SPIRAL_SCORE = 85;
```

**Create**: `constants/index.ts`

### 2. Extract String Constants

**Issue**: Repeated string literals

**Examples**:

```typescript
// Bad
router.push('/tests/spiral-test');
router.push('/tests/speech-test');

// Good
import { ROUTES } from '@/constants/routes';
router.push(ROUTES.TESTS.SPIRAL);
```

**Create**: `constants/routes.ts`

### 3. Add ESLint Rules

**Recommendations**:

- Enforce strict null checks
- Require explicit return types for functions
- Disallow `any` type
- Enforce consistent import sorting

---

## UI/UX Improvements

### 1. Loading States

**Missing everywhere**: Add loading spinners/skeletons for:

- Test selection screen
- Results screen
- History screen
- Profile screen

### 2. Error States

**Add**: User-friendly error displays:

- Network error retry buttons
- Form validation messages
- API error toasts

### 3. Empty States

**Add**: Empty state views for:

- No test history
- No devices paired
- No questionnaire completed

### 4. Pull to Refresh

**Add** to:

- History screen
- Results screen

### 5. Offline Indicator

**Add**: Banner when device is offline

### 6. Haptic Feedback

**Add**: On button presses and test completions

---

## State Management

### 1. Add Spiral Test Complete Flow

**Missing**: Full test flow for spiral test

- Upload step currently has no functionality
- Preview step needs API integration

### 2. Speech Test Store

**Missing**: Create `store/speechTestStore.ts` similar to spiral:

```typescript
interface SpeechTestState {
  recordingUri: string | null;
  uploadProgress: number;
  setRecordingUri: (uri: string | null) => void;
  setUploadProgress: (progress: number) => void;
  reset: () => void;
}
```

### 3. Tremor Test Store

**Missing**: Create `store/tremorTestStore.ts`:

```typescript
interface TremorTestState {
  sensorData: IMUData[];
  currentStep: number;
  deviceConnected: boolean;
  addSensorReading: (data: IMUData) => void;
  setCurrentStep: (step: number) => void;
  setDeviceConnected: (connected: boolean) => void;
  reset: () => void;
}
```

---

## Performance

### 1. Image Optimization

**Add**: Image compression before upload

```typescript
import * as ImageManipulator from 'expo-image-manipulator';

// Compress before upload
const compressed = await ImageManipulator.manipulateAsync(uri, [{ resize: { width: 1200 } }], {
  compress: 0.8,
  format: ImageManipulator.SaveFormat.JPEG,
});
```

### 2. Audio Recording Optimization

**Improve**: Audio compression for voice uploads

- Use AAC encoding instead of WAV
- Target 64kbps bitrate

### 3. Memoization

**Add** to expensive operations:

- `useMemo` for computed values
- `useCallback` for passed functions
- `React.memo` for list items

### 4. Bundle Size

**Consider**:

- Code splitting per route
- Lazy load non-critical components
- Remove unused dependencies

---

## Security

### 1. Secure Token Storage

**Current**: Uses AsyncStorage (not secure)

**Fix**: Use `expo-secure-store`

```typescript
import * as SecureStore from 'expo-secure-store';

// Store tokens securely
await SecureStore.setItemAsync('accessToken', token);
await SecureStore.setItemAsync('refreshToken', refreshToken);
```

### 2. Input Sanitization

**Add**: Sanitize user inputs

```typescript
import { sanitize } from './utils/sanitize';

const userInput = sanitize(rawInput);
```

### 3. Certificate Pinning (Future)

**Plan**: Add SSL pinning for production API calls

---

## Testing

### 1. Unit Tests

**Priority files**:

- `store/testsStore.ts`
- `store/spiralTestStore.ts`
- Authentication utilities

### 2. Component Tests

**Priority components**:

- `HomeScreen`
- `TestSelectionScreen`
- `TestCard`

### 3. Integration Tests

**Priority flows**:

- Complete test flow (all 3 tests)
- Results display

### 4. Testing Tools

**Add**:

```json
{
  "devDependencies": {
    "@testing-library/react-native": "^12.0.0",
    "jest-expo": "~52.0.0",
    "@types/jest": "^29.0.0"
  }
}
```

---

## Accessibility

### 1. Screen Reader Support

**Add**:

- `accessibilityLabel` to all interactive elements
- `accessibilityHint` for complex actions
- Proper heading hierarchy

### 2. Color Contrast

**Check**: All text meets WCAG AA standards

### 3. Touch Targets

**Fix**: Minimum 44x44pt touch targets

### 4. Text Scaling

**Support**: Respect system font size preferences

---

## Documentation

### 1. Component Documentation

**Add**: JSDoc comments to all components

```typescript
/**
 * Primary button component for main actions.
 *
 * @param variant - Visual style variant (primary, secondary, danger)
 * @param size - Button size (sm, md, lg)
 * @param onPress - Click handler
 * @param children - Button text/content
 */
export function PrimaryButton({ ... }) { }
```

### 2. API Types Documentation

**Add**: Document all API response types

### 3. Error Code Reference

**Create**: `docs/ERROR_CODES.md`

---

## Build & Deployment

### 1. Environment Variables

**Add**: Proper environment configuration

```typescript
// config/environment.ts
const ENV = {
  development: { API_URL: '...', ANALYTICS: false },
  staging: { API_URL: '...', ANALYTICS: true },
  production: { API_URL: '...', ANALYTICS: true },
};
```

### 2. Build Scripts

**Improve**:

```json
{
  "scripts": {
    "build:android": "expo run:android --variant release",
    "build:ios": "expo run:ios --configuration Release",
    "build:preview": "eas build -p android --profile preview"
  }
}
```

### 3. EAS Config

**Add**: `eas.json` for EAS builds

---

## Priority Summary

| Priority | Task                               | Effort  |
| -------- | ---------------------------------- | ------- |
| High     | Fix TypeScript error in testsStore | 5 min   |
| High     | Add loading states                 | 2 hours |
| High     | Add error handling                 | 2 hours |
| Medium   | Create constants files             | 1 hour  |
| Medium   | Add speech/tremor stores           | 2 hours |
| Medium   | Secure token storage               | 1 hour  |
| Low      | Full test coverage                 | 1 day   |
| Low      | Accessibility improvements         | 4 hours |

---

_Last Updated: February 2026_
