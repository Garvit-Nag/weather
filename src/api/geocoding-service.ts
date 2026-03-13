import { apiFetch } from './api-client';
import { OPENWEATHER_BASE, OPENMETEO_GEOCODING_BASE } from '@/src/lib/weather-constants';
import type { GeocodingResultType } from '@/src/types/weather-types';

export async function searchCities(query: string): Promise<GeocodingResultType[]> {
  if (!query || query.length < 2) return [];

  const owmKey = import.meta.env.VITE_OPENWEATHER_API_KEY;
  if (owmKey) {
    try {
      const results = await apiFetch<Array<{
        name: string; lat: number; lon: number;
        country: string; state?: string;
      }>>(
        `${OPENWEATHER_BASE}/geo/1.0/direct?q=${encodeURIComponent(query)}&limit=5&appid=${owmKey}`,
        'openweathermap-geo',
      );
      return results.map((r) => ({
        name: r.name,
        lat: r.lat,
        lon: r.lon,
        country: r.country,
        state: r.state,
      }));
    } catch {
      // Fall through to Open-Meteo
    }
  }

  const data = await apiFetch<{ results?: Array<{
    name: string; latitude: number; longitude: number;
    country: string; admin1?: string;
  }> }>(
    `${OPENMETEO_GEOCODING_BASE}/search?name=${encodeURIComponent(query)}&count=5&language=en&format=json`,
    'open-meteo-geo',
  );

  return (data.results || []).map((r) => ({
    name: r.name,
    lat: r.latitude,
    lon: r.longitude,
    country: r.country,
    state: r.admin1,
  }));
}

export async function reverseGeocode(lat: number, lon: number): Promise<string> {
  const owmKey = import.meta.env.VITE_OPENWEATHER_API_KEY;
  if (owmKey) {
    try {
      const results = await apiFetch<Array<{ name: string; country: string }>>(
        `${OPENWEATHER_BASE}/geo/1.0/reverse?lat=${lat}&lon=${lon}&limit=1&appid=${owmKey}`,
        'openweathermap-geo',
      );
      if (results.length > 0) return `${results[0].name}, ${results[0].country}`;
    } catch {
      // Fall through
    }
  }

  return `${lat.toFixed(2)}°, ${lon.toFixed(2)}°`;
}
