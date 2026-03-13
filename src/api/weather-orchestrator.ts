import { fetchOpenWeatherMap } from './open-weather-adapter';
import { fetchWeatherApi } from './weather-api-adapter';
import { fetchOpenMeteo } from './open-meteo-adapter';
import { FRESHNESS_THRESHOLD_MS } from '@/src/lib/weather-constants';
import type { WeatherApiResponseType, ApiSourceType } from '@/src/types/weather-types';

interface ApiProviderType {
  name: ApiSourceType;
  fetch: (lat: number, lon: number) => Promise<WeatherApiResponseType>;
}

const API_PROVIDERS: ApiProviderType[] = [
  { name: 'openweathermap', fetch: fetchOpenWeatherMap },
  { name: 'weatherapi', fetch: fetchWeatherApi },
  { name: 'open-meteo', fetch: fetchOpenMeteo },
];

function isDataFresh(lastUpdated: string): boolean {
  const age = Date.now() - new Date(lastUpdated).getTime();
  return age < FRESHNESS_THRESHOLD_MS;
}

export async function fetchWeatherWithFallback(
  lat: number,
  lon: number,
): Promise<WeatherApiResponseType> {
  let bestResult: WeatherApiResponseType | null = null;
  let bestAge = Infinity;
  const errors: string[] = [];

  for (const provider of API_PROVIDERS) {
    try {
      const result = await provider.fetch(lat, lon);
      const age = Date.now() - new Date(result.current.lastUpdated).getTime();

      if (isDataFresh(result.current.lastUpdated)) {
        return result;
      }

      if (age < bestAge) {
        bestResult = result;
        bestAge = age;
      }

      console.warn(
        `[Weather] ${provider.name} data is ${Math.round(age / 60000)}min old (threshold: ${FRESHNESS_THRESHOLD_MS / 60000}min). Trying next API...`,
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      console.warn(`[Weather] ${provider.name} failed: ${msg}`);
      errors.push(`${provider.name}: ${msg}`);
    }
  }

  if (bestResult) {
    console.warn('[Weather] All APIs returned stale data. Using freshest available.');
    return bestResult;
  }

  throw new Error(`All weather APIs failed:\n${errors.join('\n')}`);
}
