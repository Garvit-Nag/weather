import { useWeatherStore } from '@/src/store/weather-store';
import { formatTemp, formatHour, formatDay, capitalize } from '@/src/lib/weather-formatters';
import { getWeatherIconUrl } from '@/src/lib/weather-constants';
import type { ForecastPropsType } from '@/src/types/component-types';

export function Forecast({ data }: ForecastPropsType) {
  const { unit } = useWeatherStore();

  return (
    <div className="space-y-6">
      {/* Hourly Forecast — horizontal scroll, mobile friendly */}
      {data.hourly.length > 0 && (
        <div className="fade-up fade-up-delay-3">
          <h2 className="text-[10px] uppercase tracking-[0.1em] text-muted-foreground mb-2.5 font-medium px-0.5">
            Next Hours
          </h2>
          <div className="border border-border bg-card">
            <div className="flex overflow-x-auto hide-scrollbar">
              {data.hourly.map((item, i) => (
                <div
                  key={item.dt}
                  className={`flex flex-col items-center gap-1.5 px-4 sm:px-5 py-3.5 min-w-[72px] sm:min-w-[80px] flex-1 flex-shrink-0 transition-colors hover:bg-accent/50 ${
                    i > 0 ? 'border-l border-border' : ''
                  }`}
                >
                  <span className="text-[10px] text-muted-foreground font-medium tracking-wide">
                    {formatHour(item.dt)}
                  </span>
                  <img
                    src={getWeatherIconUrl(item.icon)}
                    alt={item.description}
                    className="w-7 h-7 sm:w-8 sm:h-8"
                  />
                  <span className="text-xs font-medium text-foreground">
                    {formatTemp(item.temp, unit)}
                  </span>
                  {item.pop !== undefined && item.pop > 0 && (
                    <span className="text-[9px] text-blue-400/80 font-medium">
                      {Math.round(item.pop * 100)}%
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Daily Forecast */}
      {data.daily.length > 0 && (
        <div className="fade-up fade-up-delay-4">
          <h2 className="text-[10px] uppercase tracking-[0.1em] text-muted-foreground mb-2.5 font-medium px-0.5">
            {data.daily.length}-Day Forecast
          </h2>
          <div className="border border-border bg-card divide-y divide-border">
            {data.daily.map((item) => (
              <div
                key={item.dt}
                className="flex items-center gap-2 sm:gap-3 px-3 sm:px-4 py-2.5 sm:py-3 transition-colors hover:bg-accent/50"
              >
                <span className="text-[11px] sm:text-xs font-medium text-foreground w-8 sm:w-10 shrink-0">
                  {formatDay(item.dt)}
                </span>
                <img
                  src={getWeatherIconUrl(item.icon)}
                  alt={item.description}
                  className="w-6 h-6 sm:w-7 sm:h-7 shrink-0"
                />
                {item.pop !== undefined && item.pop > 0 ? (
                  <span className="text-[9px] sm:text-[10px] text-blue-400/80 font-medium w-6 sm:w-7 text-right shrink-0">
                    {Math.round(item.pop * 100)}%
                  </span>
                ) : (
                  <span className="w-6 sm:w-7 shrink-0" />
                )}
                <span className="text-[10px] sm:text-xs text-muted-foreground flex-1 truncate hidden sm:block">
                  {capitalize(item.description)}
                </span>
                <div className="flex items-center gap-1.5 sm:gap-2 ml-auto shrink-0">
                  <span className="text-[11px] sm:text-xs text-foreground font-medium tabular-nums">
                    {formatTemp(item.tempMax, unit)}
                  </span>
                  <div className="w-12 sm:w-20 h-[3px] bg-muted relative overflow-hidden">
                    <div className="absolute inset-y-0 bg-foreground/20 transition-all" style={{ width: '100%' }} />
                  </div>
                  <span className="text-[11px] sm:text-xs text-muted-foreground tabular-nums">
                    {formatTemp(item.tempMin, unit)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
