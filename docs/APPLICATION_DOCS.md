# PD Detection Mobile App - Technical Documentation

## Table of Contents

1. [Project Overview](#project-overview)
2. [Technology Stack](#technology-stack)
3. [Project Structure](#project-structure)
4. [Application Flow](#application-flow)
5. [Core Features](#core-features)
6. [State Management](#state-management)
7. [Navigation](#navigation)
8. [Test Implementations](#test-implementations)
9. [Components](#components)
10. [API Integration (TODO)](#api-integration-todo)
11. [Configuration](#configuration)
12. [Known Limitations](#known-limitations)

---

## Project Overview

A mobile application built with Expo and React Native for conducting neurological tests to detect conditions like Parkinson's disease. The app includes three distinct tests for tremor detection, speech pattern analysis, and spiral drawing assessment.

**App Name**: PD Detection  
**Bundle ID**: com.anonymous.pddetectionapp  
**Version**: 1.0.0

---

## Technology Stack

| Category         | Technology              | Version  |
| ---------------- | ----------------------- | -------- |
| Framework        | Expo                    | ^54.0.0  |
| Runtime          | React Native            | 0.81.4   |
| Language         | TypeScript              | ~5.9.2   |
| Navigation       | Expo Router             | ~6.0.10  |
| State Management | Zustand                 | ^5.0.8   |
| Storage          | AsyncStorage            | ^2.2.0   |
| Styling          | NativeWind (Tailwind)   | latest   |
| Icons            | Lucide React Native     | ^0.548.0 |
| Camera           | Expo Camera             | ~17.0.8  |
| Animations       | React Native Reanimated | ~4.1.1   |

---

## Project Structure

```
PD-Mobile-App/
├── app/                          # Main application screens and routing
│   ├── _layout.tsx              # Root layout with Stack navigator
│   ├── index.tsx                # Splash screen
│   ├── onboarding.tsx           # Onboarding flow
│   ├── home.tsx                # Home dashboard
│   ├── test-selection.tsx      # Test selection screen
│   ├── results.tsx             # Test results display
│   ├── history.tsx             # Test history screen
│   ├── settings.tsx            # Settings screen
│   └── tests/                  # Individual test implementations
│       ├── spiral-test/        # Spiral drawing test flow
│       │   ├── index.tsx       # Instructions
│       │   ├── camera.tsx      # Camera capture
│       │   ├── preview.tsx     # Image preview
│       │   ├── uploading.tsx   # Upload simulation
│       │   └── complete.tsx    # Completion screen
│       ├── speech-test/        # Voice analysis test flow
│       │   ├── index.tsx       # Instructions
│       │   ├── recording.tsx   # Audio recording
│       │   ├── preview.tsx     # Recording preview
│       │   ├── uploading.tsx   # Upload simulation
│       │   └── complete.tsx    # Completion screen
│       └── tremor-test/        # Tremor measurement test flow
│           ├── index.tsx       # Instructions
│           ├── connecting.tsx  # Sensor connection
│           ├── testing.tsx     # Test in progress
│           ├── processing.tsx  # Processing results
│           └── complete.tsx    # Completion screen
│
├── components/                   # Reusable UI components
│   ├── screens/                # Screen components
│   │   ├── HomeScreen.tsx     # Home dashboard UI
│   │   └── TestSelectionScreen.tsx # Test selection UI
│   └── ui/                    # UI components
│       ├── BackHeader.tsx      # Header with back navigation
│       ├── Badge.tsx           # Status badges
│       ├── Button.tsx          # Standard button
│       ├── CheckIcon.tsx       # Checkmark icon
│       ├── Container.tsx       # Safe area container
│       ├── InstructionCard.tsx # Instruction display cards
│       ├── PrimaryButton.tsx   # Primary action button
│       ├── TestCard.tsx       # Test selection cards
│       └── TestHeader.tsx      # Test screen headers
│
├── store/                       # State management
│   ├── testsStore.ts           # Main test state (Zustand)
│   └── spiralTestStore.ts     # Spiral test specific state
│
├── constants/                   # App constants
│   └── Colors.ts               # Color palette (empty)
│
├── assets/                      # Static assets
│   ├── icon.png               # App icon
│   ├── splash.png             # Splash screen image
│   └── adaptive-icon.png      # Adaptive icon
│
├── app.json                    # Expo configuration
├── package.json                # Dependencies
├── tsconfig.json              # TypeScript config
├── babel.config.js            # Babel config
├── metro.config.js            # Metro bundler config
├── tailwind.config.js         # Tailwind config
└── eslint.config.js           # ESLint config
```

---

## Application Flow

### 1. App Launch

```
Splash Screen (index.tsx)
    │
    ├── Animated logo display (2 seconds)
    │
    └── Navigate to → Home Screen (home.tsx)
```

### 2. Test Selection Flow

```
Home Screen
    │
    ├── Click "Start New Test" / "Continue Tests"
    │
    └── Test Selection Screen (test-selection.tsx)
            │
            ├── Spiral Drawing Test
            │       └── app/tests/spiral-test/
            │
            ├── Voice Analysis Test
            │       └── app/tests/speech-test/
            │
            └── Tremor Measurement
                    └── app/tests/tremor-test/
```

### 3. Results Flow

```
All 3 Tests Completed
    │
    ├── View Results (results.tsx)
    │       ├── Summary View
    │       └── Detailed View
    │
    └── Test History (history.tsx)
            └── Previous results with trends
```

---

## Core Features

### 1. Tremor Test (`/tests/tremor-test`)

**Purpose**: Measure hand tremors using device motion sensors

**Flow**:

1. Instructions screen → Explain test requirements
2. Connecting screen → Initialize sensor connection
3. Testing screen → Record motion data (generates random mock data)
4. Processing screen → Analyze results
5. Complete screen → Show score (hardcoded: 78)

**Technical Details**:

- Uses device accelerometer/gyroscope (mock implementation)
- Generates random sensor data using `Math.random()`
- Hardcoded score of 78

**File**: `app/tests/tremor-test/`

---

### 2. Speech Test (`/tests/speech-test`)

**Purpose**: Analyze voice patterns for PD indicators

**Flow**:

1. Instructions screen → Explain recording requirements
2. Recording screen → Record voice (generates random waveform)
3. Preview screen → Review recording
4. Uploading screen → Simulate upload
5. Complete screen → Show score (hardcoded: 82)

**Technical Details**:

- Audio recording simulation
- Random waveform data generation
- Hardcoded score of 82

**File**: `app/tests/speech-test/`

---

### 3. Spiral Test (`/tests/spiral-test`)

**Purpose**: Analyze drawing patterns for motor control issues

**Flow**:

1. Instructions screen → Explain drawing requirements
2. Camera screen → Capture drawing photo
3. Preview screen → Review captured image
4. Uploading screen → Simulate upload
5. Complete screen → Show score (hardcoded: 85)

**Technical Details**:

- Uses Expo Camera for image capture
- Image stored in spiralTestStore
- Hardcoded score of 85

**File**: `app/tests/spiral-test/`

---

## State Management

### Main Store (`store/testsStore.ts`)

The primary Zustand store managing all test states with AsyncStorage persistence.

**State Interface**:

```typescript
interface TestsState {
  tests: Record<string, TestResult>; // Test statuses
  testHistory: TestHistoryItem[]; // Historical results

  // Getters
  getTestStatus: (testId: string) => TestStatus;
  getTestResult: (testId: string) => TestResult | undefined;
  getCompletedCount: () => number;
  getTotalCount: () => number;
  getProgress: () => number;
  areAllTestsCompleted: () => boolean;
  getTestHistory: () => TestHistoryItem[];

  // Actions
  startTest: (testId: string) => void;
  completeTest: (testId: string, data?: Partial<TestResult>) => void;
  resetTest: (testId: string) => void;
  resetAllTests: () => void;
  addTestResultToHistory: (result: TestHistoryItem) => void;
  clearTestHistory: () => void;
}
```

**Test Status Types**:

```typescript
type TestStatus = 'not-started' | 'in-progress' | 'completed';
```

**Test IDs**:

- `spiral-test` - Spiral drawing test
- `speech-test` - Voice analysis test
- `tremor-test` - Tremor measurement test

**Risk Level Calculation** (Placeholder):

```typescript
let riskLevel: 'Low' | 'Medium' | 'High' = 'Low';
if (overallScore < 70) {
  riskLevel = 'High';
} else if (overallScore < 85) {
  riskLevel = 'Medium';
}
```

**Persistence**:

- Storage key: `tests-storage`
- Uses AsyncStorage via Zustand persist middleware
- Persists: test statuses and test history

---

### Spiral Test Store (`store/spiralTestStore.ts`)

Manages spiral test-specific state (captured image).

```typescript
interface SpiralTestState {
  capturedImage: string | null;
  uploadProgress: number;
  setCapturedImage: (uri: string | null) => void;
  setUploadProgress: (progress: number) => void;
  reset: () => void;
}
```

---

## Navigation

### Navigation Structure

The app uses **Expo Router** with a **Stack Navigator**.

**Root Layout** (`app/_layout.tsx`):

```typescript
<Stack screenOptions={{ headerShown: false }}>
  <Stack.Screen name="index" />           // Splash
  <Stack.Screen name="onboarding" />       // Onboarding
  <Stack.Screen name="home" />             // Home
  <Stack.Screen name="test-selection" />  // Test Selection
  <Stack.Screen name="tests/drawing" />   // Spiral Test
  <Stack.Screen name="tests/speech" />    // Speech Test
  <Stack.Screen name="tests/tremor" />    // Tremor Test
  <Stack.Screen name="results" />         // Results
  <Stack.Screen name="history" />         // History
  <Stack.Screen name="settings" />        // Settings
</Stack>
```

**Navigation Transitions**:

- Slide from right animation
- Background color: `#F8FAFC`

---

## Test Implementations

### Complete Test Flow

Each test follows a consistent flow:

```
Instructions → Test Execution → Processing → Complete
     ↓                ↓              ↓          ↓
  - Explain      - Capture       - Analyze   - Show
    requirements  data            data        result
```

### Score Generation (Placeholder)

Current mock score generation:

- **Spiral Test**: Hardcoded 85
- **Speech Test**: Hardcoded 82
- **Tremor Test**: Hardcoded 78

Overall score calculation:

```typescript
const overallScore = Math.round((spiralScore + speechScore + tremorScore) / 3);
```

---

## Components

### Screen Components

| Component           | File                                         | Description                       |
| ------------------- | -------------------------------------------- | --------------------------------- |
| HomeScreen          | `components/screens/HomeScreen.tsx`          | Main dashboard with test progress |
| TestSelectionScreen | `components/screens/TestSelectionScreen.tsx` | Test selection with progress bar  |

### UI Components

| Component       | File                                | Description                                       |
| --------------- | ----------------------------------- | ------------------------------------------------- |
| BackHeader      | `components/ui/BackHeader.tsx`      | Header with back navigation and optional subtitle |
| Badge           | `components/ui/Badge.tsx`           | Status badges (completed, in-progress)            |
| Button          | `components/ui/Button.tsx`          | Standard button with variants                     |
| CheckIcon       | `components/ui/CheckIcon.tsx`       | Checkmark icon                                    |
| Container       | `components/ui/Container.tsx`       | Safe area wrapper                                 |
| InstructionCard | `components/ui/InstructionCard.tsx` | Numbered instruction cards                        |
| PrimaryButton   | `components/ui/PrimaryButton.tsx`   | Primary action button                             |
| TestCard        | `components/ui/TestCard.tsx`        | Test selection cards with status                  |
| TestHeader      | `components/ui/TestHeader.tsx`      | Header for test screens                           |

---

## API Integration (TODO)

The following features require backend API integration:

### Store Logic

- [ ] Replace placeholder score calculation algorithm (`testsStore.ts:141`)
- [ ] Replace risk level determination algorithm (`testsStore.ts:144`)
- [ ] Implement actual data storage/retrieval

### Test Completion Screens

- [ ] Spiral test: Get actual score from API (`spiral-test/complete.tsx:19`)
- [ ] Speech test: Get actual score from API (`speech-test/complete.tsx:17`)
- [ ] Tremor test: Get actual score from API (`tremor-test/complete.tsx:17`)

### Test Implementation Screens

- [ ] Tremor test: Replace random sensor data with actual accelerometer data (`tremor-test/testing.tsx:31`)
- [ ] Speech test: Replace random waveform with actual audio analysis (`speech-test/recording.tsx:39`)

### History Screen

- [ ] Fetch actual history from API instead of mock data (`history.tsx:16`)
- [ ] Implement actual trend calculation (`history.tsx:76-77`)

### Results Screen

- [ ] Implement share functionality (`results.tsx:178`)
- [ ] Implement export PDF functionality (`results.tsx:187`)
- [ ] Fetch actual test results from API (`results.tsx:26`)

### Settings Screen

- [ ] Implement logout functionality (`settings.tsx:26`)
- [ ] Implement data sync (`settings.tsx:51`)
- [ ] Implement theme switching (`settings.tsx:56`)

---

## Configuration

### app.json Configuration

```json
{
  "expo": {
    "name": "PD Detection",
    "slug": "pd-detection-app",
    "scheme": "pddetection",
    "version": "1.0.0",
    "platforms": ["ios", "android", "web"],
    "orientation": "portrait",
    "icon": "./assets/icon.png",
    "userInterfaceStyle": "light",
    "plugins": [
      "expo-router",
      [
        "expo-camera",
        {
          "cameraPermission": "Allow $(PRODUCT_NAME) to access your camera for spiral drawing tests."
        }
      ]
    ],
    "android": {
      "package": "com.anonymous.pddetectionapp",
      "permissions": ["android.permission.CAMERA", "android.permission.RECORD_AUDIO"]
    }
  }
}
```

### Required Permissions

| Permission       | Purpose                          |
| ---------------- | -------------------------------- |
| CAMERA           | Capture spiral drawing photos    |
| RECORD_AUDIO     | Record voice for speech analysis |
| (Motion Sensors) | Measure hand tremors             |

---

## Known Limitations

### Current Placeholder Implementations

1. **Random Data Generation**
   - Tremor test uses `Math.random()` for sensor data
   - Speech test uses random waveform visualization

2. **Hardcoded Scores**
   - All test scores are hardcoded placeholders
   - Need API integration for actual analysis

3. **Mock History Data**
   - History screen shows mock data when no history exists
   - Trend calculations use placeholder logic

4. **No Authentication**
   - No user login/signup flow
   - Settings show placeholder for logout

5. **No Data Sync**
   - Data stored locally only
   - No cloud backup

### Data Persistence

- Uses AsyncStorage for local persistence
- Data persists across app restarts
- No encryption on stored data

---

## Running the App

### Development

```bash
# Install dependencies
npm install

# Start development server
npm start

# Run on Android
npm run android

# Run on iOS
npm run ios

# Run on web
npm run web
```

### Linting

```bash
# Check code
npm run lint

# Format code
npm run format
```

---

## Color Palette

| Color         | Hex     | Usage                       |
| ------------- | ------- | --------------------------- |
| Primary Blue  | #2563EB | Primary actions, highlights |
| Dark Blue     | #1E3A8A | Headers, text               |
| Light Blue    | #DBEAFE | Backgrounds, badges         |
| Success Green | #10B981 | Success states              |
| Warning Amber | #F59E0B | Medium risk                 |
| Error Red     | #DC2626 | High risk, errors           |
| Gray          | #6B7280 | Secondary text              |
| Light Gray    | #F3F4F6 | Card backgrounds            |

---

## Architecture Notes

### Component Pattern

Screens use a separation of concerns pattern:

- `app/*.tsx` - Page routing and data fetching
- `components/screens/*.tsx` - UI logic only
- `components/ui/*.tsx` - Reusable UI components
- `store/*.ts` - State management

### Data Flow

```
User Action → Component → Store Action → State Update → UI Re-render
                                          ↓
                                   AsyncStorage (persist)
```

### Navigation Pattern

- File-based routing via Expo Router
- Stack navigator for all screens
- Programmatic navigation via `router.push()`, `router.replace()`

---

## Future Enhancements

1. **Backend Integration**
   - Real API endpoints for analysis
   - Cloud data storage
   - User authentication

2. **Advanced Analysis**
   - ML-based spiral drawing analysis
   - Voice pattern recognition
   - Real-time tremor detection

3. **User Features**
   - User profiles
   - Push notifications for reminders
   - Data export/import

4. **UI/UX Improvements**
   - Dark mode support
   - Accessibility features
   - Multiple language support

---

_Last Updated: February 2026_
_Version: 1.0.0_
