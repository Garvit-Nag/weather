import { useWeather } from '@/src/hooks/useWeather';
import { CurrentWeather } from './CurrentWeather';
import { Forecast } from './Forecast';
import { AirPollution } from './AirPollution';
import { LoadingSkeleton } from './LoadingSkeleton';
import { ErrorScreen } from './ErrorScreen';
import { ApiKeyMissing } from './ApiKeyMissing';
import type { WeatherDashboardPropsType } from '@/src/types/component-types';

export function WeatherDashboard({ lat, lon }: WeatherDashboardPropsType) {
  const { data, isLoading, error, refetch } = useWeather(lat, lon);

  if (isLoading) {
    return <LoadingSkeleton />;
  }

  if (error) {
    return (
      <ErrorScreen
        message={error instanceof Error ? error.message : 'Failed to fetch weather data'}
        onRetry={() => refetch()}
      />
    );
  }

  if (!data) {
    return <LoadingSkeleton />;
  }

  return (
    <div className="space-y-8">
      <ApiKeyMissing />
      <CurrentWeather data={data.current} />
      <Forecast data={data.forecast} />
      {data.airQuality && <AirPollution data={data.airQuality} />}
    </div>
  );
}
