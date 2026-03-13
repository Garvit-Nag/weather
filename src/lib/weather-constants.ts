/* ── API Configuration ── */

export const OPENWEATHER_BASE = 'https://api.openweathermap.org';
export const WEATHERAPI_BASE = 'https://api.weatherapi.com/v1';
export const OPENMETEO_BASE = 'https://api.open-meteo.com/v1';
export const OPENMETEO_AIR_BASE = 'https://air-quality-api.open-meteo.com/v1';
export const OPENMETEO_GEOCODING_BASE = 'https://geocoding-api.open-meteo.com/v1';

/* Freshness threshold in milliseconds (30 minutes) */
export const FRESHNESS_THRESHOLD_MS = 30 * 60 * 1000;

/* React Query cache settings */
export const STALE_TIME_MS = 5 * 60 * 1000;       // 5 min
export const REFETCH_INTERVAL_MS = 10 * 60 * 1000; // 10 min

/* API request timeout */
export const API_TIMEOUT_MS = 8000;

/* ── WMO Weather Codes → Description & Icon ── */
/* Used by Open-Meteo which returns WMO codes instead of icon strings */

export const WMO_CODES: Record<number, { description: string; icon: string }> = {
  0:  { description: 'Clear sky', icon: '01d' },
  1:  { description: 'Mainly clear', icon: '02d' },
  2:  { description: 'Partly cloudy', icon: '03d' },
  3:  { description: 'Overcast', icon: '04d' },
  45: { description: 'Fog', icon: '50d' },
  48: { description: 'Depositing rime fog', icon: '50d' },
  51: { description: 'Light drizzle', icon: '09d' },
  53: { description: 'Moderate drizzle', icon: '09d' },
  55: { description: 'Dense drizzle', icon: '09d' },
  56: { description: 'Freezing drizzle', icon: '09d' },
  57: { description: 'Dense freezing drizzle', icon: '09d' },
  61: { description: 'Slight rain', icon: '10d' },
  63: { description: 'Moderate rain', icon: '10d' },
  65: { description: 'Heavy rain', icon: '10d' },
  66: { description: 'Freezing rain', icon: '13d' },
  67: { description: 'Heavy freezing rain', icon: '13d' },
  71: { description: 'Slight snowfall', icon: '13d' },
  73: { description: 'Moderate snowfall', icon: '13d' },
  75: { description: 'Heavy snowfall', icon: '13d' },
  77: { description: 'Snow grains', icon: '13d' },
  80: { description: 'Slight rain showers', icon: '09d' },
  81: { description: 'Moderate rain showers', icon: '09d' },
  82: { description: 'Violent rain showers', icon: '09d' },
  85: { description: 'Slight snow showers', icon: '13d' },
  86: { description: 'Heavy snow showers', icon: '13d' },
  95: { description: 'Thunderstorm', icon: '11d' },
  96: { description: 'Thunderstorm with slight hail', icon: '11d' },
  99: { description: 'Thunderstorm with heavy hail', icon: '11d' },
};

/* ── WeatherAPI.com condition code → OpenWeather-style icon ── */
export function weatherApiCodeToIcon(code: number, isDay: boolean): string {
  const suffix = isDay ? 'd' : 'n';
  if (code === 1000) return `01${suffix}`;
  if (code === 1003) return `02${suffix}`;
  if (code === 1006) return `03${suffix}`;
  if (code === 1009) return `04${suffix}`;
  if ([1030, 1135, 1147].includes(code)) return `50${suffix}`;
  if ([1063, 1150, 1153, 1168, 1171, 1180, 1183, 1186, 1189, 1192, 1195, 1198, 1201, 1240, 1243, 1246].includes(code)) return `10${suffix}`;
  if ([1066, 1069, 1072, 1114, 1117, 1204, 1207, 1210, 1213, 1216, 1219, 1222, 1225, 1237, 1249, 1252, 1255, 1258, 1261, 1264].includes(code)) return `13${suffix}`;
  if ([1087, 1273, 1276, 1279, 1282].includes(code)) return `11${suffix}`;
  return `03${suffix}`;
}

/* ── AQI Labels ── */
export const AQI_LABELS: Record<number, string> = {
  1: 'Good',
  2: 'Fair',
  3: 'Moderate',
  4: 'Poor',
  5: 'Very Poor',
};

export function getAqiLabel(aqi: number): string {
  if (aqi <= 50) return 'Good';
  if (aqi <= 100) return 'Moderate';
  if (aqi <= 150) return 'Unhealthy for Sensitive';
  if (aqi <= 200) return 'Unhealthy';
  if (aqi <= 300) return 'Very Unhealthy';
  return 'Hazardous';
}

export function getAqiColor(aqi: number): string {
  if (aqi <= 50) return 'text-green-500';
  if (aqi <= 100) return 'text-yellow-500';
  if (aqi <= 150) return 'text-orange-500';
  if (aqi <= 200) return 'text-red-500';
  if (aqi <= 300) return 'text-purple-500';
  return 'text-rose-900';
}

/* ── OpenWeather Icon URL ── */
export function getWeatherIconUrl(icon: string): string {
  return `https://openweathermap.org/img/wn/${icon}@2x.png`;
}

/* ── US EPA AQI from Open-Meteo scale (already 0-500 US) ── */
export function normalizeAqi(usAqi: number): number {
  // Already on US EPA scale, but clamp to valid range
  return Math.max(0, Math.min(500, Math.round(usAqi)));
}
