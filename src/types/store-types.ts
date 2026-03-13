export type ThemeType = 'light' | 'dark';
export type UnitType = 'metric' | 'imperial';

export interface CoordsType {
  lat: number;
  lon: number;
}

export interface WeatherStoreStateType {
  theme: ThemeType;
  unit: UnitType;
  coords: CoordsType | null;
  city: string;
  isLocationDenied: boolean;
}

export interface WeatherStoreActionsType {
  setTheme: (theme: ThemeType) => void;
  toggleTheme: () => void;
  setUnit: (unit: UnitType) => void;
  toggleUnit: () => void;
  setCoords: (coords: CoordsType | null) => void;
  setCity: (city: string) => void;
  setIsLocationDenied: (isDenied: boolean) => void;
}

export type WeatherStoreType = WeatherStoreStateType & WeatherStoreActionsType;
