import { useQuery } from '@tanstack/react-query';
import { fetchWeatherWithFallback } from '@/src/api/weather-orchestrator';
import { searchCities, reverseGeocode } from '@/src/api/geocoding-service';
import { STALE_TIME_MS, REFETCH_INTERVAL_MS } from '@/src/lib/weather-constants';
import type { WeatherApiResponseType, GeocodingResultType } from '@/src/types/weather-types';
import { useState, useRef, useEffect } from 'react';
import { useWeatherStore } from '@/src/store/weather-store';

/**
 * Fetches weather data for given coordinates.
 */
export function useWeather(lat: number | null, lon: number | null) {
  return useQuery<WeatherApiResponseType>({
    queryKey: ['weather', lat, lon],
    queryFn: () => fetchWeatherWithFallback(lat!, lon!),
    enabled: lat !== null && lon !== null,
    staleTime: STALE_TIME_MS,
    refetchInterval: REFETCH_INTERVAL_MS,
    retry: 2,
    retryDelay: 1000,
  });
}

/**
 * Searches for cities matching the given query string.
 */
export function useCitySearch(query: string) {
  return useQuery<GeocodingResultType[]>({
    queryKey: ['geocoding', query],
    queryFn: () => searchCities(query),
    enabled: query.length >= 2,
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });
}

/**
 * Manages geolocation state and requests.
 */
export function useGeolocation() {
  const { setCoords, setCity, setIsLocationDenied } = useWeatherStore();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const hasRequested = useRef(false);

  const handleRequestLocation = () => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser');
      setIsLocationDenied(true);
      return;
    }

    setIsLoading(true);
    setError(null);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        setCoords({ lat: latitude, lon: longitude });

        try {
          const cityName = await reverseGeocode(latitude, longitude);
          setCity(cityName);
        } catch {
          setCity(`${latitude.toFixed(2)}°, ${longitude.toFixed(2)}°`);
        }

        setIsLoading(false);
      },
      (err) => {
        console.warn('[Geolocation] Permission denied or error:', err.message);
        setIsLocationDenied(true);
        setError(err.message);
        setIsLoading(false);
      },
      {
        enableHighAccuracy: false,
        timeout: 10000,
        maximumAge: 300000,
      },
    );
  };

  /**
   * Auto-request location on the first component mount.
   */
  useEffect(() => {
    if (!hasRequested.current) {
      hasRequested.current = true;
      queueMicrotask(() => {
        handleRequestLocation();
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { isLoading, error, handleRequestLocation };
}
