import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type TestStatus = 'not-started' | 'in-progress' | 'completed';

export interface TestResult {
  id: string;
  status: TestStatus;
  completedAt?: string;
  score?: number;
  imageUri?: string; // For spiral test
  audioUri?: string; // For speech test
  data?: any; // Additional test data
}

interface TestsState {
  tests: Record<string, TestResult>;

  // Getters
  getTestStatus: (testId: string) => TestStatus;
  getTestResult: (testId: string) => TestResult | undefined;
  getCompletedCount: () => number;
  getTotalCount: () => number;
  getProgress: () => number;
  areAllTestsCompleted: () => boolean;

  // Actions
  startTest: (testId: string) => void;
  completeTest: (testId: string, data?: Partial<TestResult>) => void;
  resetTest: (testId: string) => void;
  resetAllTests: () => void;
}

const initialTests: Record<string, TestResult> = {
  'spiral-test': {
    id: 'spiral-test',
    status: 'not-started',
  },
  'speech-test': {
    id: 'speech-test',
    status: 'not-started',
  },
  'tremor-test': {
    id: 'tremor-test',
    status: 'not-started',
  },
};

export const useTestsStore = create<TestsState>()(
  persist(
    (set, get) => ({
      tests: initialTests,

      // Getters
      getTestStatus: (testId) => {
        return get().tests[testId]?.status || 'not-started';
      },

      getTestResult: (testId) => {
        return get().tests[testId];
      },

      getCompletedCount: () => {
        return Object.values(get().tests).filter((test) => test.status === 'completed').length;
      },

      getTotalCount: () => {
        return Object.keys(get().tests).length;
      },

      getProgress: () => {
        const completed = get().getCompletedCount();
        const total = get().getTotalCount();
        return total > 0 ? completed / total : 0;
      },

      areAllTestsCompleted: () => {
        return Object.values(get().tests).every((test) => test.status === 'completed');
      },

      // Actions
      startTest: (testId) => {
        set((state) => ({
          tests: {
            ...state.tests,
            [testId]: {
              ...state.tests[testId],
              status: 'in-progress',
            },
          },
        }));
      },

      completeTest: (testId, data = {}) => {
        set((state) => ({
          tests: {
            ...state.tests,
            [testId]: {
              ...state.tests[testId],
              ...data,
              status: 'completed',
              completedAt: new Date().toISOString(),
            },
          },
        }));
      },

      resetTest: (testId) => {
        set((state) => ({
          tests: {
            ...state.tests,
            [testId]: {
              id: testId,
              status: 'not-started',
            },
          },
        }));
      },

      resetAllTests: () => {
        set({ tests: initialTests });
      },
    }),
    {
      name: 'tests-storage',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
