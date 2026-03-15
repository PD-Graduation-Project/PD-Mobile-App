import { create } from 'zustand';
import type { ID } from '@/types/api';

interface ActiveGroupState {
  groupId: ID | null;
  isCreating: boolean;
  error: string | null;

  setGroupId: (id: ID) => void;
  setCreating: (creating: boolean) => void;
  setError: (error: string | null) => void;
  clearGroup: () => void;
}

export const useActiveGroupStore = create<ActiveGroupState>()((set) => ({
  groupId: null,
  isCreating: false,
  error: null,

  setGroupId: (id) => set({ groupId: id, isCreating: false, error: null }),
  setCreating: (creating) => set({ isCreating: creating }),
  setError: (error) => set({ error, isCreating: false }),
  clearGroup: () => set({ groupId: null, isCreating: false, error: null }),
}));
