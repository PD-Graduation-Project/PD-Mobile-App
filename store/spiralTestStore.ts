import { create } from 'zustand';

interface SpiralTestState {
  capturedImage: string | null;
  uploadProgress: number;
  testCompleted: boolean;
  setCapturedImage: (uri: string | null) => void;
  setUploadProgress: (progress: number) => void;
  setTestCompleted: (completed: boolean) => void;
  resetTest: () => void;
}

export const useSpiralTestStore = create<SpiralTestState>((set) => ({
  capturedImage: null,
  uploadProgress: 0,
  testCompleted: false,
  setCapturedImage: (uri) => set({ capturedImage: uri }),
  setUploadProgress: (progress) => set({ uploadProgress: progress }),
  setTestCompleted: (completed) => set({ testCompleted: completed }),
  resetTest: () =>
    set({
      capturedImage: null,
      uploadProgress: 0,
      testCompleted: false,
    }),
}));
