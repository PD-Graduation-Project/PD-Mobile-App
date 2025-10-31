import { create } from 'zustand';

interface SpiralTestState {
  capturedImage: string | null;
  uploadProgress: number;
  setCapturedImage: (uri: string | null) => void;
  setUploadProgress: (progress: number) => void;
  reset: () => void;
}

export const useSpiralTestStore = create<SpiralTestState>((set) => ({
  capturedImage: null,
  uploadProgress: 0,
  setCapturedImage: (uri) => set({ capturedImage: uri }),
  setUploadProgress: (progress) => set({ uploadProgress: progress }),
  reset: () => set({ capturedImage: null, uploadProgress: 0 }),
}));
