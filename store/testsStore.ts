import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type TestStatus = 'not-started' | 'in-progress' | 'completed';

export interface TestHistoryItem {
  id: string;
  date: string;
  risk: 'Low' | 'Medium' | 'High';
  score: number;
  details?: {
    spiral?: number;
    voice?: number;
    tremor?: number;
  };
  testResults?: Record<string, any>;
}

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
  testHistory: TestHistoryItem[];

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

const initialTestHistory: TestHistoryItem[] = [];

export const useTestsStore = create<TestsState>()(
  persist(
    (set, get) => ({
      tests: initialTests,
      testHistory: initialTestHistory,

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

      getTestHistory: () => {
        return get().testHistory;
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
        set((state) => {
          const updatedTests: Record<string, TestResult> = {
            ...state.tests,
            [testId]: {
              ...state.tests[testId],
              ...data,
              status: 'completed' as TestStatus,
              completedAt: new Date().toISOString(),
            },
          };

          // Check if all tests are now completed
          const allCompleted = Object.values(updatedTests).every(
            (test) => test.status === 'completed'
          );

          // If all tests are now completed, add to history
          if (allCompleted) {
            // Calculate overall scores from all test results
            const spiralScore = updatedTests['spiral-test']?.score || 0;
            const speechScore = updatedTests['speech-test']?.score || 0;
            const tremorScore = updatedTests['tremor-test']?.score || 0;

            // Calculate overall score (this is a placeholder algorithm)
            const overallScore = Math.round((spiralScore + speechScore + tremorScore) / 3);

            // Determine risk level based on score (placeholder algorithm)
            let riskLevel: 'Low' | 'Medium' | 'High' = 'Low';
            if (overallScore < 70) {
              riskLevel = 'High';
            } else if (overallScore < 85) {
              riskLevel = 'Medium';
            }

            // Add to test history
            const newHistory = [
              {
                id: `test-${Date.now()}`, // Generate unique ID
                date: new Date().toLocaleDateString('en-US', {
                  month: 'long',
                  day: 'numeric',
                  year: 'numeric',
                }),
                risk: riskLevel,
                score: overallScore,
                details: {
                  spiral: spiralScore,
                  voice: speechScore,
                  tremor: tremorScore,
                },
              },
              ...state.testHistory,
            ]; // Add new result to the beginning of the history array

            return {
              tests: updatedTests,
              testHistory: newHistory,
            };
          }

          return { tests: updatedTests };
        });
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

      addTestResultToHistory: (result) => {
        set((state) => {
          // Add the new result to the beginning of the history array
          const newHistory = [result, ...state.testHistory];
          return { testHistory: newHistory };
        });
      },

      clearTestHistory: () => {
        set({ testHistory: [] });
      },
    }),
    {
      name: 'tests-storage',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
