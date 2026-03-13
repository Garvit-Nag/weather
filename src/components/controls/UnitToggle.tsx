import { useWeatherStore } from '@/src/store/weather-store';

export function UnitToggle() {
  const { unit, setUnit } = useWeatherStore();

  return (
    <div className="flex border border-border overflow-hidden">
      <button
        onClick={() => setUnit('metric')}
        className={`px-3 py-1.5 text-xs font-medium transition-colors ${
          unit === 'metric'
            ? 'bg-foreground text-background'
            : 'bg-transparent text-muted-foreground hover:text-foreground'
        }`}
        aria-label="Use Celsius"
      >
        °C
      </button>
      <button
        onClick={() => setUnit('imperial')}
        className={`px-3 py-1.5 text-xs font-medium transition-colors border-l border-border ${
          unit === 'imperial'
            ? 'bg-foreground text-background'
            : 'bg-transparent text-muted-foreground hover:text-foreground'
        }`}
        aria-label="Use Fahrenheit"
      >
        °F
      </button>
    </div>
  );
}
