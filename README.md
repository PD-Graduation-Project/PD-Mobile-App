# Grad Mobile App

A mobile application built with Expo and React Native for conducting neurological tests to detect conditions like Parkinson's disease. The app includes various tests for tremor, speech, and spiral drawing analysis.

## Project Structure

```
├── app/                    # Main application screens and routing
│   ├── _layout.tsx        # Main navigation layout
│   ├── index.tsx          # Splash screen
│   ├── onboarding.tsx     # Onboarding flow
│   ├── home.tsx           # Home screen
│   ├── test-selection.tsx # Test selection screen
│   ├── results.tsx        # Test results screen
│   ├── history.tsx        # Test history screen
│   ├── settings.tsx       # Settings screen
│   └── tests/             # Individual test implementations
│       ├── speech-test/   # Speech test components
│       ├── spiral-test/   # Spiral test components
│       └── tremor-test/   # Tremor test components
├── components/            # Reusable UI components
│   ├── screens/           # Screen components
│   └── ui/                # UI components
├── store/                 # State management
├── constants/             # Constants and configurations
├── assets/                # Static assets
└── docs/                  # Documentation
```

## Features

- **Tremor Test**: Tests for hand tremor detection
- **Speech Test**: Tests for speech pattern analysis
- **Spiral Test**: Drawing test for motor function assessment
- **Results Display**: Shows detailed analysis of test results
- **Test History**: Keeps track of previous tests and trends
- **Settings**: User preferences and app configuration

## Available Scripts

- `npm start` - Start the development server
- `npm run android` - Run on Android device/emulator
- `npm run ios` - Run on iOS device/simulator
- `npm run web` - Run on web browser
- `npm run lint` - Check code for linting and formatting issues
- `npm run format` - Format code with ESLint and Prettier

## Technologies Used

- [Expo](https://expo.dev/) - Cross-platform development framework
- [React Native](https://reactnative.dev/) - Mobile application framework
- [Expo Router](https://docs.expo.dev/routing/introduction/) - File-based routing
- [Zustand](https://docs.pmnd.rs/zustand) - State management
- [NativeWind](https://www.nativewind.dev/) - Tailwind CSS for React Native
- [TypeScript](https://www.typescriptlang.org/) - Type-safe JavaScript

## Mock Data Architecture

The application uses a comprehensive mock data system to simulate API responses and test results until the backend services are fully implemented. The mock data architecture includes:

### State Management
- Uses Zustand stores in `/store/` directory with persistent storage via AsyncStorage
- Mock data is generated within the test components and stored in the global state
- Test results are saved as completed with mock scores when tests finish

### Mock Implementations
- **Tremor Test**: Generates random sensor data and completes with mock score of 78
- **Speech Test**: Generates random waveform data and completes with mock score of 82
- **Spiral Test**: Generates mock score of 85 when completed
- Results screen displays mock analysis results and scores based on completed tests

### Mock Data Flow
- User Input → Local Storage (Mock) → Store → UI
- Tests simulate real-world scenarios with randomized mock data
- Trend calculations in history screen use mock data for demonstration

## Current TODOs

### App Screens

#### History Screen (`app/history.tsx`)
- [ ] Replace with specific test result navigation when API is ready (Line 36)
- [ ] Implement actual trend calculation from API data when available (Line 75)

#### Settings Screen (`app/settings.tsx`)
- [ ] Implement logout functionality when authentication is connected (Line 26)
- [ ] Implement data sync when connected to the server (Line 51)
- [ ] Implement theme switching functionality (Line 56)

#### Results Screen (`app/results.tsx`)
- [ ] Implement share functionality when API is ready (Line 178)
- [ ] Implement export PDF functionality when API is ready (Line 187)

## Mocked Logic (To be replaced when API is ready)

### Store Logic
- **testsStore.ts**: Placeholder algorithm for calculating overall scores (Line 141)
- **testsStore.ts**: Placeholder algorithm for determining risk levels based on scores (Line 144)
- Test completion logic uses hardcoded scores instead of analysis from API

### History Screen Logic
- **history.tsx**: Fallback to hardcoded mock data when no history exists (Line 15)
- **history.tsx**: Placeholder logic using `Math.random()` for trend calculation (Lines 76-77)

### Test Completion Screens
- **spiral-test/complete.tsx**: Hardcoded score of 85 (Line 19)
- **speech-test/complete.tsx**: Hardcoded score of 82 (Line 17)
- **tremor-test/complete.tsx**: Hardcoded score of 78 (Line 17)
- **tremor-test/testing.tsx**: Hardcoded score of 78 (Line 46)

### Test Implementation Screens
- **tremor-test/testing.tsx**: Generates random sensor data using `Math.random()` (Line 31)
- **tremor-test/testing.tsx**: Waveform visualization uses random data (Line 91)
- **speech-test/recording.tsx**: Generates random waveform data using `Math.random()` (Line 39)
- **speech-test/recording.tsx**: Waveform visualization uses random data (Line 126)
- **speech-test/recording.tsx**: Multiple instances of hardcoded score of 82 (Lines 29, 78)

### Data Visualization
- Multiple waveform placeholders and visualization components that display generated random data
- Placeholder UI elements for test examples and guidance that don't connect to real data

## Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start the development server:
   ```bash
   npm run start
   ```

3. Choose your preferred platform:
   - Use the Expo Go app on your phone to scan the QR code
   - Run on Android: `npm run android`
   - Run on iOS: `npm run ios`

## Architecture

This app uses Expo Router for navigation with a stack-based navigation system. State is managed using Zustand stores located in the `store/` directory. UI components are styled using NativeWind which provides Tailwind CSS functionality for React Native.

### UI Components

Reusable UI components are located in `components/ui/`:
- `BackHeader.tsx` - Header with back navigation
- `Badge.tsx` - Status badges
- `Button.tsx` - Standard button component
- `CheckIcon.tsx` - Checkmark icon
- `Container.tsx` - Container wrapper
- `InstructionCard.tsx` - Card for displaying instructions
- `PrimaryButton.tsx` - Primary action button
- `TestCard.tsx` - Card for test selection
- `TestHeader.tsx` - Header for test screens

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Make your changes
4. Commit your changes (`git commit -m 'Add amazing feature'`)
5. Push to the branch (`git push origin feature/amazing-feature`)
6. Open a Pull Request