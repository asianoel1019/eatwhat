import { create } from 'zustand';
import type { Store } from '@/shared/types';

interface SessionState {
  recommendations: Store[];
  decidedStore: Store | null;
  planBOriginName: string | null;
  antiFatigueHint: string | null;
  isSyncingTiles: boolean;
  syncStatusText: string;
  setRecommendations: (stores: Store[]) => void;
  setDecidedStore: (store: Store | null) => void;
  setPlanBOriginName: (name: string | null) => void;
  setAntiFatigueHint: (hint: string | null) => void;
  setSyncStatus: (isSyncing: boolean, text?: string) => void;
}

export const useSessionStore = create<SessionState>((set) => ({
  recommendations: [],
  decidedStore: null,
  planBOriginName: null,
  antiFatigueHint: null,
  isSyncingTiles: false,
  syncStatusText: '',
  setRecommendations: (recommendations) => set({ recommendations }),
  setDecidedStore: (decidedStore) => set({ decidedStore }),
  setPlanBOriginName: (planBOriginName) => set({ planBOriginName }),
  setAntiFatigueHint: (antiFatigueHint) => set({ antiFatigueHint }),
  setSyncStatus: (isSyncingTiles, syncStatusText = '') => set({ isSyncingTiles, syncStatusText }),
}));
