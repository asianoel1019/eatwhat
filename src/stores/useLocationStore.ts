import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { CorridorModeConfig } from '@/shared/types';

interface LocationState {
  currentLocationId: string;
  searchRadius: number;
  corridorConfig: CorridorModeConfig;
  isLocationSheetOpen: boolean;
  setCurrentLocationId: (id: string) => void;
  setSearchRadius: (radius: number) => void;
  setCorridorConfig: (cfg: CorridorModeConfig) => void;
  setLocationSheetOpen: (open: boolean) => void;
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
      isLocationSheetOpen: false,
      setCurrentLocationId: (id) => set({ currentLocationId: id }),
      setSearchRadius: (radius) => set({ searchRadius: radius }),
      setCorridorConfig: (cfg) => set({ corridorConfig: cfg }),
      setLocationSheetOpen: (open) => set({ isLocationSheetOpen: open }),
    }),
    {
      name: 'eatwhat-v2-location',
      partialize: (state) => ({
        currentLocationId: state.currentLocationId,
        searchRadius: state.searchRadius,
        corridorConfig: state.corridorConfig,
      }),
    }
  )
);
