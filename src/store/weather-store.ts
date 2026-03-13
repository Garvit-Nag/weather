import { create } from 'zustand';
import type { WeatherStoreType, ThemeType, UnitType, CoordsType } from '@/src/types/store-types';

function getInitialTheme(): ThemeType {
  if (typeof window === 'undefined') return 'dark';
  const stored = localStorage.getItem('weather-theme');
  if (stored === 'light' || stored === 'dark') return stored;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function getInitialUnit(): UnitType {
  if (typeof window === 'undefined') return 'metric';
  const stored = localStorage.getItem('weather-unit');
  if (stored === 'metric' || stored === 'imperial') return stored;
  return 'metric';
}

function applyTheme(theme: ThemeType) {
  const root = document.documentElement;
  if (theme === 'dark') {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }
  localStorage.setItem('weather-theme', theme);
}

export const useWeatherStore = create<WeatherStoreType>((set, get) => ({
  theme: getInitialTheme(),
  unit: getInitialUnit(),
  coords: null,
  city: '',
  isLocationDenied: false,

  setTheme: (theme: ThemeType) => {
    applyTheme(theme);
    set({ theme });
  },

  toggleTheme: () => {
    const next = get().theme === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    set({ theme: next });
  },

  setUnit: (unit: UnitType) => {
    localStorage.setItem('weather-unit', unit);
    set({ unit });
  },

  toggleUnit: () => {
    const next = get().unit === 'metric' ? 'imperial' : 'metric';
    localStorage.setItem('weather-unit', next);
    set({ unit: next });
  },

  setCoords: (coords: CoordsType | null) => set({ coords }),
  setCity: (city: string) => set({ city }),
  setIsLocationDenied: (isDenied: boolean) => set({ isLocationDenied: isDenied }),
}));
