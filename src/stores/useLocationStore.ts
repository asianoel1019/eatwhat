import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { CorridorModeConfig } from '@/shared/types';

interface LocationState {
  currentLocationId: string;
  searchRadius: number;
  corridorConfig: CorridorModeConfig;
  setCurrentLocationId: (id: string) => void;
  setSearchRadius: (radius: number) => void;
  setCorridorConfig: (cfg: CorridorModeConfig) => void;
}

export const useLocationStore = create<LocationState>()(
  persist(
    (set) => ({
      currentLocationId: '',
      searchRadius: 800,
      corridorConfig: {
        enabled: false,
        fromLocId: '',
        toLocId: '',
      },
      setCurrentLocationId: (id) => set({ currentLocationId: id }),
      setSearchRadius: (radius) => set({ searchRadius: radius }),
      setCorridorConfig: (cfg) => set({ corridorConfig: cfg }),
    }),
    {
      name: 'eatwhat-v2-location',
    }
  )
);
