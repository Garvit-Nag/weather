import { useQuery } from '@tanstack/react-query';
import { fetchWeatherWithFallback, searchCities, reverseGeocode } from '@/src/api/weather-api';
import { STALE_TIME_MS, REFETCH_INTERVAL_MS } from '@/src/lib/weather-constants';
import type { WeatherApiResponse, GeocodingResult } from '@/src/types/weather-types';
import { useState, useRef, useEffect } from 'react';
import { useWeatherStore } from '@/src/store/weatherStore';

/* ── Weather data hook ── */
export function useWeather(lat: number | null, lon: number | null) {
  return useQuery<WeatherApiResponse>({
    queryKey: ['weather', lat, lon],
    queryFn: () => fetchWeatherWithFallback(lat!, lon!),
    enabled: lat !== null && lon !== null,
    staleTime: STALE_TIME_MS,
    refetchInterval: REFETCH_INTERVAL_MS,
    retry: 2,
    retryDelay: 1000,
  });
}

/* ── City search hook ── */
export function useCitySearch(query: string) {
  return useQuery<GeocodingResult[]>({
    queryKey: ['geocoding', query],
    queryFn: () => searchCities(query),
    enabled: query.length >= 2,
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });
}

/* ── Geolocation hook ── */
export function useGeolocation() {
  const { setCoords, setCity, setLocationDenied } = useWeatherStore();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const hasRequested = useRef(false);

  const requestLocation = () => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser');
      setLocationDenied(true);
      return;
    }

    setLoading(true);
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

        setLoading(false);
      },
      (err) => {
        console.warn('[Geolocation] Permission denied or error:', err.message);
        setLocationDenied(true);
        setError(err.message);
        setLoading(false);
      },
      {
        enableHighAccuracy: false,
        timeout: 10000,
        maximumAge: 300000,
      },
    );
  };

  // Auto-request location on first call
  useEffect(() => {
    if (!hasRequested.current) {
      hasRequested.current = true;
      queueMicrotask(() => {
        requestLocation();
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { loading, error, requestLocation };
}
