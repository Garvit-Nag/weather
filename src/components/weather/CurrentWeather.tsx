import {
  Droplets, Wind, Eye, Gauge, Sunrise, Sunset,
  Thermometer, CloudRain, Navigation, Sun,
} from 'lucide-react';
import { useWeatherStore } from '@/src/store/weather-store';
import { formatTemp, formatWind, formatVisibility, formatPressure, formatTime, getRelativeTime, formatWindDirection, capitalize } from '@/src/lib/weather-formatters';
import { getWeatherIconUrl } from '@/src/lib/weather-constants';
import { DetailItem } from './DetailItem';
import type { CurrentWeatherPropsType } from '@/src/types/component-types';

export function CurrentWeather({ data }: CurrentWeatherPropsType) {
  const { unit, city } = useWeatherStore();

  return (
    <div className="space-y-5 fade-up">
      {/* Hero weather card */}
      <div className="relative border border-border bg-card p-5 sm:p-8 overflow-hidden">
        {/* Subtle gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary/[0.02] to-transparent pointer-events-none" />
        
        <div className="relative flex flex-col sm:flex-row items-start sm:items-center gap-5">
          <div className="flex items-center gap-4">
            <img
              src={getWeatherIconUrl(data.icon)}
              alt={data.description}
              className="w-16 h-16 sm:w-20 sm:h-20 drop-shadow-md"
            />
            <div>
              <h1 className="text-5xl sm:text-7xl font-extralight tracking-tighter text-foreground leading-none">
                {formatTemp(data.temp, unit)}
              </h1>
              <p className="text-xs sm:text-sm text-muted-foreground mt-1.5 tracking-wide">
                {capitalize(data.description)}
              </p>
            </div>
          </div>

          <div className="sm:ml-auto text-left sm:text-right space-y-0.5">
            <p className="text-sm font-medium text-foreground tracking-tight">
              {city || data.city}
            </p>
            {data.country && (
              <p className="text-[11px] text-muted-foreground">{data.country}</p>
            )}
            <div className="flex sm:flex-col gap-2 sm:gap-0.5 mt-2 sm:mt-1">
              <p className="text-[11px] text-muted-foreground">
                Feels like {formatTemp(data.feelsLike, unit)}
              </p>
              <p className="text-[11px] text-muted-foreground">
                H {formatTemp(data.tempMax, unit)} · L {formatTemp(data.tempMin, unit)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Data freshness indicator */}
      <div className="flex items-center gap-2.5 px-3 py-2 border border-border bg-card text-[11px] text-muted-foreground fade-up fade-up-delay-1">
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full bg-green-500/40" />
          <span className="relative inline-flex h-2 w-2 bg-green-500" />
        </span>
        <span>
          Updated {getRelativeTime(data.lastUpdated)} · via{' '}
          <span className="text-foreground font-medium">{data.apiSource}</span>
        </span>
      </div>

      {/* Detail grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-px bg-border fade-up fade-up-delay-2">
        <DetailItem
          icon={<Thermometer className="h-3.5 w-3.5" />}
          label="Feels Like"
          value={formatTemp(data.feelsLike, unit)}
        />
        <DetailItem
          icon={<Droplets className="h-3.5 w-3.5" />}
          label="Humidity"
          value={`${data.humidity}%`}
        />
        <DetailItem
          icon={<Wind className="h-3.5 w-3.5" />}
          label="Wind"
          value={`${formatWind(data.windSpeed, unit)} ${formatWindDirection(data.windDeg)}`}
        />
        {data.windGust !== undefined && (
          <DetailItem
            icon={<Navigation className="h-3.5 w-3.5" />}
            label="Gust"
            value={formatWind(data.windGust, unit)}
          />
        )}
        <DetailItem
          icon={<Gauge className="h-3.5 w-3.5" />}
          label="Pressure"
          value={formatPressure(data.pressure)}
        />
        <DetailItem
          icon={<Eye className="h-3.5 w-3.5" />}
          label="Visibility"
          value={formatVisibility(data.visibility, unit)}
        />
        <DetailItem
          icon={<CloudRain className="h-3.5 w-3.5" />}
          label="Clouds"
          value={`${data.clouds}%`}
        />
        {data.uvi !== undefined && (
          <DetailItem
            icon={<Sun className="h-3.5 w-3.5" />}
            label="UV Index"
            value={`${data.uvi}`}
          />
        )}
        <DetailItem
          icon={<Sunrise className="h-3.5 w-3.5" />}
          label="Sunrise"
          value={data.sunrise ? formatTime(data.sunrise) : '—'}
        />
        <DetailItem
          icon={<Sunset className="h-3.5 w-3.5" />}
          label="Sunset"
          value={data.sunset ? formatTime(data.sunset) : '—'}
        />
      </div>
    </div>
  );
}
