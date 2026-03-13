import { create } from 'zustand';
import type { WeatherStore, Theme, Unit, Coords } from '@/src/types/store-types';

/* ── Initialize theme without flicker ── */
function getInitialTheme(): Theme {
  if (typeof window === 'undefined') return 'dark';
  const stored = localStorage.getItem('weather-theme');
  if (stored === 'light' || stored === 'dark') return stored;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function getInitialUnit(): Unit {
  if (typeof window === 'undefined') return 'metric';
  const stored = localStorage.getItem('weather-unit');
  if (stored === 'metric' || stored === 'imperial') return stored;
  return 'metric';
}

function applyTheme(theme: Theme) {
  const root = document.documentElement;
  if (theme === 'dark') {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }
  localStorage.setItem('weather-theme', theme);
}

export const useWeatherStore = create<WeatherStore>((set, get) => ({
  theme: getInitialTheme(),
  unit: getInitialUnit(),
  coords: null,
  city: '',
  locationDenied: false,

  setTheme: (theme: Theme) => {
    applyTheme(theme);
    set({ theme });
  },

  toggleTheme: () => {
    const next = get().theme === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    set({ theme: next });
  },

  setUnit: (unit: Unit) => {
    localStorage.setItem('weather-unit', unit);
    set({ unit });
  },

  toggleUnit: () => {
    const next = get().unit === 'metric' ? 'imperial' : 'metric';
    localStorage.setItem('weather-unit', next);
    set({ unit: next });
  },

  setCoords: (coords: Coords | null) => set({ coords }),
  setCity: (city: string) => set({ city }),
  setLocationDenied: (denied: boolean) => set({ locationDenied: denied }),
}));
