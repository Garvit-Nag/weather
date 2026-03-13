export type Theme = 'light' | 'dark';
export type Unit = 'metric' | 'imperial';

export interface Coords {
  lat: number;
  lon: number;
}

export interface WeatherStoreState {
  theme: Theme;
  unit: Unit;
  coords: Coords | null;
  city: string;
  locationDenied: boolean;
}

export interface WeatherStoreActions {
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
  setUnit: (unit: Unit) => void;
  toggleUnit: () => void;
  setCoords: (coords: Coords | null) => void;
  setCity: (city: string) => void;
  setLocationDenied: (denied: boolean) => void;
}

export type WeatherStore = WeatherStoreState & WeatherStoreActions;
