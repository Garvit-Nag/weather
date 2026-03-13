import { AlertTriangle } from 'lucide-react';

export function ApiKeyMissing() {
  const hasOWM = !!import.meta.env.VITE_OPENWEATHER_API_KEY;
  const hasWA = !!import.meta.env.VITE_WEATHERAPI_KEY;

  if (hasOWM && hasWA) return null;

  const missing: string[] = [];
  if (!hasOWM) missing.push('OpenWeatherMap');
  if (!hasWA) missing.push('WeatherAPI');

  return (
    <div className="flex items-start gap-2 px-3 py-2 border border-yellow-500/20 bg-yellow-500/5 text-xs text-yellow-600 dark:text-yellow-400">
      <AlertTriangle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
      <div>
        <p className="font-medium">Missing API keys: {missing.join(', ')}</p>
        <p className="text-yellow-600/70 dark:text-yellow-400/70">
          Using Open-Meteo as fallback. Add keys to <code className="bg-yellow-500/10 px-1">.env</code> for multi-source redundancy.
        </p>
      </div>
    </div>
  );
}
