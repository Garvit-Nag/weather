import { apiFetch } from './api-client';
import {
  OPENWEATHER_BASE,
  WEATHERAPI_BASE,
  OPENMETEO_BASE,
  OPENMETEO_AIR_BASE,
  OPENMETEO_GEOCODING_BASE,
  FRESHNESS_THRESHOLD_MS,
  WMO_CODES,
  weatherApiCodeToIcon,
  getAqiLabel,
  normalizeAqi,
} from '@/src/lib/weather-constants';
import type {
  WeatherApiResponse,
  StandardWeather,
  StandardForecast,
  StandardAirQuality,
  ForecastItem,
  DailyForecastItem,
  ApiSource,
  OpenWeatherCurrentRaw,
  OpenWeatherForecastRaw,
  OpenWeatherAirPollutionRaw,
  WeatherApiRaw,
  OpenMeteoCurrentRaw,
  OpenMeteoAirQualityRaw,
  GeocodingResult,
} from '@/src/types/weather-types';

/* ═══════════════════════════════════════════════════
   ADAPTER 1: OpenWeatherMap
   ═══════════════════════════════════════════════════ */

async function fetchOpenWeatherMap(lat: number, lon: number): Promise<WeatherApiResponse> {
  const key = import.meta.env.VITE_OPENWEATHER_API_KEY;
  if (!key) throw new Error('OpenWeatherMap API key not configured');

  const base = `${OPENWEATHER_BASE}/data/2.5`;
  const params = `lat=${lat}&lon=${lon}&appid=${key}&units=metric`;

  const [current, forecast, air] = await Promise.all([
    apiFetch<OpenWeatherCurrentRaw>(`${base}/weather?${params}`, 'openweathermap'),
    apiFetch<OpenWeatherForecastRaw>(`${base}/forecast?${params}`, 'openweathermap'),
    apiFetch<OpenWeatherAirPollutionRaw>(`${base}/air_pollution?${params}`, 'openweathermap').catch(() => null),
  ]);

  return {
    current: translateOWMCurrent(current),
    forecast: translateOWMForecast(forecast),
    airQuality: air ? translateOWMAirQuality(air) : null,
  };
}

function translateOWMCurrent(raw: OpenWeatherCurrentRaw): StandardWeather {
  return {
    temp: raw.main.temp,
    feelsLike: raw.main.feels_like,
    tempMin: raw.main.temp_min,
    tempMax: raw.main.temp_max,
    humidity: raw.main.humidity,
    pressure: raw.main.pressure,
    windSpeed: raw.wind.speed,
    windDeg: raw.wind.deg,
    windGust: raw.wind.gust,
    clouds: raw.clouds.all,
    visibility: raw.visibility,
    description: raw.weather[0]?.description || 'Unknown',
    icon: raw.weather[0]?.icon || '01d',
    sunrise: raw.sys.sunrise,
    sunset: raw.sys.sunset,
    lastUpdated: new Date(raw.dt * 1000).toISOString(),
    apiSource: 'openweathermap',
    city: raw.name,
    country: raw.sys.country,
  };
}

function translateOWMForecast(raw: OpenWeatherForecastRaw): StandardForecast {
  const hourly: ForecastItem[] = raw.list.slice(0, 8).map((item) => ({
    dt: item.dt,
    temp: item.main.temp,
    tempMin: item.main.temp_min,
    tempMax: item.main.temp_max,
    feelsLike: item.main.feels_like,
    humidity: item.main.humidity,
    pressure: item.main.pressure,
    windSpeed: item.wind.speed,
    windDeg: item.wind.deg,
    clouds: item.clouds.all,
    description: item.weather[0]?.description || '',
    icon: item.weather[0]?.icon || '01d',
    pop: item.pop,
  }));

  // Group by day for daily forecast
  const dayMap = new Map<string, typeof raw.list>();
  for (const item of raw.list) {
    const day = new Date(item.dt * 1000).toDateString();
    if (!dayMap.has(day)) dayMap.set(day, []);
    dayMap.get(day)!.push(item);
  }

  const daily: DailyForecastItem[] = Array.from(dayMap.entries()).slice(0, 5).map(([, items]) => {
    return {
      dt: items[0].dt,
      tempMin: Math.min(...items.map((i) => i.main.temp_min)),
      tempMax: Math.max(...items.map((i) => i.main.temp_max)),
      humidity: Math.round(items.reduce((s, i) => s + i.main.humidity, 0) / items.length),
      windSpeed: Math.max(...items.map((i) => i.wind.speed)),
      description: items[Math.floor(items.length / 2)].weather[0]?.description || '',
      icon: items[Math.floor(items.length / 2)].weather[0]?.icon || '01d',
      pop: Math.max(...items.map((i) => i.pop)),
    };
  });

  return { hourly, daily, apiSource: 'openweathermap' };
}

function translateOWMAirQuality(raw: OpenWeatherAirPollutionRaw): StandardAirQuality {
  const item = raw.list[0];
  const aqiValue = item.main.aqi; // 1-5 scale
  const usAqi = aqiValue * 50; // rough conversion to 0-250 range
  return {
    aqi: usAqi,
    aqiLabel: getAqiLabel(usAqi),
    pm25: item.components.pm2_5,
    pm10: item.components.pm10,
    co: item.components.co,
    no2: item.components.no2,
    so2: item.components.so2,
    o3: item.components.o3,
    apiSource: 'openweathermap',
  };
}

/* ═══════════════════════════════════════════════════
   ADAPTER 2: WeatherAPI.com
   ═══════════════════════════════════════════════════ */

async function fetchWeatherApi(lat: number, lon: number): Promise<WeatherApiResponse> {
  const key = import.meta.env.VITE_WEATHERAPI_KEY;
  if (!key) throw new Error('WeatherAPI key not configured');

  const raw = await apiFetch<WeatherApiRaw>(
    `${WEATHERAPI_BASE}/forecast.json?key=${key}&q=${lat},${lon}&days=5&aqi=yes`,
    'weatherapi',
  );

  return {
    current: translateWeatherApiCurrent(raw),
    forecast: translateWeatherApiForecast(raw),
    airQuality: raw.current.air_quality ? translateWeatherApiAirQuality(raw) : null,
  };
}

function translateWeatherApiCurrent(raw: WeatherApiRaw): StandardWeather {
  const firstDay = raw.forecast.forecastday[0];
  const sunriseStr = firstDay?.astro?.sunrise || '6:00 AM';
  const sunsetStr = firstDay?.astro?.sunset || '6:00 PM';

  // Parse sunrise/sunset from "06:00 AM" format to unix timestamps
  const today = new Date(raw.location.localtime);
  const parseTimeStr = (timeStr: string): number => {
    const match = timeStr.match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i);
    if (!match) return Math.floor(today.getTime() / 1000);
    let hours = parseInt(match[1]);
    const minutes = parseInt(match[2]);
    const ampm = match[3].toUpperCase();
    if (ampm === 'PM' && hours !== 12) hours += 12;
    if (ampm === 'AM' && hours === 12) hours = 0;
    const d = new Date(today);
    d.setHours(hours, minutes, 0, 0);
    return Math.floor(d.getTime() / 1000);
  };

  // Determine if it's currently daytime
  const nowEpoch = raw.location.localtime_epoch;
  const sunriseEpoch = parseTimeStr(sunriseStr);
  const sunsetEpoch = parseTimeStr(sunsetStr);
  const isDay = nowEpoch >= sunriseEpoch && nowEpoch < sunsetEpoch;

  return {
    temp: raw.current.temp_c,
    feelsLike: raw.current.feelslike_c,
    tempMin: firstDay?.day?.mintemp_c ?? raw.current.temp_c,
    tempMax: firstDay?.day?.maxtemp_c ?? raw.current.temp_c,
    humidity: raw.current.humidity,
    pressure: raw.current.pressure_mb,
    windSpeed: raw.current.wind_kph / 3.6, // convert to m/s
    windDeg: raw.current.wind_degree,
    windGust: raw.current.gust_kph ? raw.current.gust_kph / 3.6 : undefined,
    clouds: raw.current.cloud,
    visibility: raw.current.vis_km * 1000, // convert to meters
    description: raw.current.condition.text,
    icon: weatherApiCodeToIcon(raw.current.condition.code, isDay),
    sunrise: sunriseEpoch,
    sunset: sunsetEpoch,
    uvi: raw.current.uv,
    lastUpdated: new Date(raw.current.last_updated_epoch * 1000).toISOString(),
    apiSource: 'weatherapi',
    city: raw.location.name,
    country: raw.location.country,
  };
}

function translateWeatherApiForecast(raw: WeatherApiRaw): StandardForecast {
  // Hourly: take next 24 hours from all forecast days
  const now = Math.floor(Date.now() / 1000);
  const allHourly = raw.forecast.forecastday.flatMap((day) => day.hour);
  const futureHourly = allHourly.filter((h) => h.time_epoch > now);

  const hourly: ForecastItem[] = futureHourly.slice(0, 8).map((h) => ({
    dt: h.time_epoch,
    temp: h.temp_c,
    tempMin: h.temp_c,
    tempMax: h.temp_c,
    feelsLike: h.feelslike_c,
    humidity: h.humidity,
    pressure: h.pressure_mb,
    windSpeed: h.wind_kph / 3.6,
    windDeg: h.wind_degree,
    clouds: h.cloud,
    description: h.condition.text,
    icon: weatherApiCodeToIcon(h.condition.code, true),
    pop: h.chance_of_rain / 100,
  }));

  const daily: DailyForecastItem[] = raw.forecast.forecastday.map((day) => ({
    dt: day.date_epoch,
    tempMin: day.day.mintemp_c,
    tempMax: day.day.maxtemp_c,
    humidity: day.day.avghumidity,
    windSpeed: day.day.maxwind_kph / 3.6,
    description: day.day.condition.text,
    icon: weatherApiCodeToIcon(day.day.condition.code, true),
    pop: day.day.daily_chance_of_rain / 100,
  }));

  return { hourly, daily, apiSource: 'weatherapi' };
}

function translateWeatherApiAirQuality(raw: WeatherApiRaw): StandardAirQuality {
  const aq = raw.current.air_quality!;
  const usAqi = (aq['us-epa-index'] || 1) * 50;
  return {
    aqi: usAqi,
    aqiLabel: getAqiLabel(usAqi),
    pm25: aq.pm2_5,
    pm10: aq.pm10,
    co: aq.co,
    no2: aq.no2,
    so2: aq.so2,
    o3: aq.o3,
    apiSource: 'weatherapi',
  };
}

/* ═══════════════════════════════════════════════════
   ADAPTER 3: Open-Meteo (no API key needed)
   ═══════════════════════════════════════════════════ */

async function fetchOpenMeteo(lat: number, lon: number): Promise<WeatherApiResponse> {
  const currentParams = [
    'temperature_2m', 'relative_humidity_2m', 'apparent_temperature',
    'surface_pressure', 'wind_speed_10m', 'wind_direction_10m',
    'wind_gusts_10m', 'cloud_cover', 'weather_code',
  ].join(',');

  const hourlyParams = [
    'temperature_2m', 'relative_humidity_2m', 'apparent_temperature',
    'surface_pressure', 'wind_speed_10m', 'wind_direction_10m',
    'cloud_cover', 'weather_code', 'precipitation_probability',
  ].join(',');

  const dailyParams = [
    'temperature_2m_max', 'temperature_2m_min', 'weather_code',
    'wind_speed_10m_max', 'precipitation_probability_max',
    'sunrise', 'sunset',
  ].join(',');

  const [weather, airQuality] = await Promise.all([
    apiFetch<OpenMeteoCurrentRaw>(
      `${OPENMETEO_BASE}/forecast?latitude=${lat}&longitude=${lon}&current=${currentParams}&hourly=${hourlyParams}&daily=${dailyParams}&timezone=auto&forecast_days=5`,
      'open-meteo',
    ),
    apiFetch<OpenMeteoAirQualityRaw>(
      `${OPENMETEO_AIR_BASE}/air-quality?latitude=${lat}&longitude=${lon}&current=pm2_5,pm10,carbon_monoxide,nitrogen_dioxide,sulphur_dioxide,ozone,us_aqi,european_aqi`,
      'open-meteo',
    ).catch(() => null),
  ]);

  return {
    current: translateOpenMeteoCurrent(weather),
    forecast: translateOpenMeteoForecast(weather),
    airQuality: airQuality ? translateOpenMeteoAirQuality(airQuality) : null,
  };
}

function translateOpenMeteoCurrent(raw: OpenMeteoCurrentRaw): StandardWeather {
  const wmo = WMO_CODES[raw.current.weather_code] || { description: 'Unknown', icon: '01d' };
  const sunrise = raw.daily?.sunrise?.[0];
  const sunset = raw.daily?.sunset?.[0];

  return {
    temp: raw.current.temperature_2m,
    feelsLike: raw.current.apparent_temperature,
    tempMin: raw.daily?.temperature_2m_min?.[0] ?? raw.current.temperature_2m,
    tempMax: raw.daily?.temperature_2m_max?.[0] ?? raw.current.temperature_2m,
    humidity: raw.current.relative_humidity_2m,
    pressure: raw.current.surface_pressure,
    windSpeed: raw.current.wind_speed_10m / 3.6, // km/h to m/s
    windDeg: raw.current.wind_direction_10m,
    windGust: raw.current.wind_gusts_10m ? raw.current.wind_gusts_10m / 3.6 : undefined,
    clouds: raw.current.cloud_cover,
    visibility: 10000, // Open-Meteo doesn't provide visibility; use default
    description: wmo.description,
    icon: wmo.icon,
    sunrise: sunrise ? Math.floor(new Date(sunrise).getTime() / 1000) : 0,
    sunset: sunset ? Math.floor(new Date(sunset).getTime() / 1000) : 0,
    lastUpdated: new Date(raw.current.time).toISOString(),
    apiSource: 'open-meteo',
    city: '', // Open-Meteo doesn't return city name
    country: '',
  };
}

function translateOpenMeteoForecast(raw: OpenMeteoCurrentRaw): StandardForecast {
  const now = Date.now();
  // Hourly
  const hourly: ForecastItem[] = [];
  if (raw.hourly) {
    for (let i = 0; i < raw.hourly.time.length && hourly.length < 8; i++) {
      const t = new Date(raw.hourly.time[i]).getTime();
      if (t <= now) continue;
      const wmo = WMO_CODES[raw.hourly.weather_code[i]] || { description: 'Unknown', icon: '01d' };
      hourly.push({
        dt: Math.floor(t / 1000),
        temp: raw.hourly.temperature_2m[i],
        tempMin: raw.hourly.temperature_2m[i],
        tempMax: raw.hourly.temperature_2m[i],
        feelsLike: raw.hourly.apparent_temperature[i],
        humidity: raw.hourly.relative_humidity_2m[i],
        pressure: raw.hourly.surface_pressure[i],
        windSpeed: raw.hourly.wind_speed_10m[i] / 3.6,
        windDeg: raw.hourly.wind_direction_10m[i],
        clouds: raw.hourly.cloud_cover[i],
        description: wmo.description,
        icon: wmo.icon,
        pop: raw.hourly.precipitation_probability?.[i] ? raw.hourly.precipitation_probability[i] / 100 : undefined,
      });
    }
  }

  // Daily
  const daily: DailyForecastItem[] = [];
  if (raw.daily) {
    for (let i = 0; i < raw.daily.time.length; i++) {
      const wmo = WMO_CODES[raw.daily.weather_code[i]] || { description: 'Unknown', icon: '01d' };
      daily.push({
        dt: Math.floor(new Date(raw.daily.time[i]).getTime() / 1000),
        tempMin: raw.daily.temperature_2m_min[i],
        tempMax: raw.daily.temperature_2m_max[i],
        humidity: 0,
        windSpeed: raw.daily.wind_speed_10m_max[i] / 3.6,
        description: wmo.description,
        icon: wmo.icon,
        pop: raw.daily.precipitation_probability_max?.[i] ? raw.daily.precipitation_probability_max[i] / 100 : undefined,
        sunrise: raw.daily.sunrise?.[i] ? Math.floor(new Date(raw.daily.sunrise[i]).getTime() / 1000) : undefined,
        sunset: raw.daily.sunset?.[i] ? Math.floor(new Date(raw.daily.sunset[i]).getTime() / 1000) : undefined,
      });
    }
  }

  return { hourly, daily, apiSource: 'open-meteo' };
}

function translateOpenMeteoAirQuality(raw: OpenMeteoAirQualityRaw): StandardAirQuality {
  const usAqi = normalizeAqi(raw.current.us_aqi);
  return {
    aqi: usAqi,
    aqiLabel: getAqiLabel(usAqi),
    pm25: raw.current.pm2_5,
    pm10: raw.current.pm10,
    co: raw.current.carbon_monoxide,
    no2: raw.current.nitrogen_dioxide,
    so2: raw.current.sulphur_dioxide,
    o3: raw.current.ozone,
    apiSource: 'open-meteo',
  };
}

/* ═══════════════════════════════════════════════════
   ORCHESTRATOR: Ranked API with freshness check
   ═══════════════════════════════════════════════════ */

interface ApiProvider {
  name: ApiSource;
  fetch: (lat: number, lon: number) => Promise<WeatherApiResponse>;
}

const API_PROVIDERS: ApiProvider[] = [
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
): Promise<WeatherApiResponse> {
  let bestResult: WeatherApiResponse | null = null;
  let bestAge = Infinity;
  const errors: string[] = [];

  for (const provider of API_PROVIDERS) {
    try {
      const result = await provider.fetch(lat, lon);
      const age = Date.now() - new Date(result.current.lastUpdated).getTime();

      // If this data is fresh, use it immediately
      if (isDataFresh(result.current.lastUpdated)) {
        return result;
      }

      // Otherwise, track the freshest result we've seen
      if (age < bestAge) {
        bestResult = result;
        bestAge = age;
      }

      // Data isn't fresh, try next API
      console.warn(
        `[Weather] ${provider.name} data is ${Math.round(age / 60000)}min old (threshold: ${FRESHNESS_THRESHOLD_MS / 60000}min). Trying next API...`,
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      console.warn(`[Weather] ${provider.name} failed: ${msg}`);
      errors.push(`${provider.name}: ${msg}`);
    }
  }

  // Return the freshest result even if stale
  if (bestResult) {
    console.warn('[Weather] All APIs returned stale data. Using freshest available.');
    return bestResult;
  }

  // All APIs failed
  throw new Error(`All weather APIs failed:\n${errors.join('\n')}`);
}

/* ═══════════════════════════════════════════════════
   GEOCODING
   ═══════════════════════════════════════════════════ */

export async function searchCities(query: string): Promise<GeocodingResult[]> {
  if (!query || query.length < 2) return [];

  // Try OpenWeatherMap geocoding first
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

  // Fallback: Open-Meteo geocoding (no key needed)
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

/* ── Reverse geocoding (coords → city name) ── */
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

  // Open-Meteo doesn't have reverse geocoding, return coords as fallback
  return `${lat.toFixed(2)}°, ${lon.toFixed(2)}°`;
}
