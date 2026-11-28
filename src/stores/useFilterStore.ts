import { create } from 'zustand';
import type { MealTime, WeatherContext } from '@/shared/types';

export function detectCurrentMealTime(): { mealTime: MealTime; label: string } {
  const h = new Date().getHours();
  if (h >= 5 && h < 11) return { mealTime: 'breakfast', label: '早餐時段' };
  if (h >= 11 && h < 14) return { mealTime: 'lunch', label: '午餐時段' };
  if (h >= 14 && h < 17) return { mealTime: 'teatime', label: '下午茶時段' };
  if (h >= 17 && h < 21) return { mealTime: 'dinner', label: '晚餐時段' };
  return { mealTime: 'late_night', label: '深夜宵夜時段' };
}

interface FilterState {
  selectedMealTime: MealTime | 'all';
  selectedCuisine: string;
  onlyOpenNow: boolean;
  isLateNightRadar: boolean;
  weather: WeatherContext | null;
  setSelectedMealTime: (mealTime: MealTime | 'all') => void;
  setSelectedCuisine: (cuisine: string) => void;
  toggleOnlyOpenNow: () => void;
  toggleLateNightRadar: () => void;
  setWeather: (weather: WeatherContext | null) => void;
}

const initialDetected = detectCurrentMealTime();

export const useFilterStore = create<FilterState>((set) => ({
  selectedMealTime: initialDetected.mealTime,
  selectedCuisine: 'all',
  onlyOpenNow: false,
  isLateNightRadar: initialDetected.mealTime === 'late_night',
  weather: null,
  setSelectedMealTime: (mealTime) => set({ selectedMealTime: mealTime }),
  setSelectedCuisine: (cuisine) => set({ selectedCuisine: cuisine }),
  toggleOnlyOpenNow: () => set((s) => ({ onlyOpenNow: !s.onlyOpenNow })),
  toggleLateNightRadar: () =>
    set((s) => ({
      isLateNightRadar: !s.isLateNightRadar,
      selectedMealTime: !s.isLateNightRadar ? 'late_night' : s.selectedMealTime,
    })),
  setWeather: (weather) => set({ weather }),
}));
