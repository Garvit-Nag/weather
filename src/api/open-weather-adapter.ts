import { apiFetch } from './api-client';
import { OPENWEATHER_BASE, getAqiLabel } from '@/src/lib/weather-constants';
import type {
  WeatherApiResponseType,
  StandardWeatherType,
  StandardForecastType,
  StandardAirQualityType,
  ForecastItemType,
  DailyForecastItemType,
  OpenWeatherCurrentRawType,
  OpenWeatherForecastRawType,
  OpenWeatherAirPollutionRawType,
} from '@/src/types/weather-types';

export async function fetchOpenWeatherMap(lat: number, lon: number): Promise<WeatherApiResponseType> {
  const key = import.meta.env.VITE_OPENWEATHER_API_KEY;
  if (!key) throw new Error('OpenWeatherMap API key not configured');

  const base = `${OPENWEATHER_BASE}/data/2.5`;
  const params = `lat=${lat}&lon=${lon}&appid=${key}&units=metric`;

  const [current, forecast, air] = await Promise.all([
    apiFetch<OpenWeatherCurrentRawType>(`${base}/weather?${params}`, 'openweathermap'),
    apiFetch<OpenWeatherForecastRawType>(`${base}/forecast?${params}`, 'openweathermap'),
    apiFetch<OpenWeatherAirPollutionRawType>(`${base}/air_pollution?${params}`, 'openweathermap').catch(() => null),
  ]);

  return {
    current: translateOWMCurrent(current),
    forecast: translateOWMForecast(forecast),
    airQuality: air ? translateOWMAirQuality(air) : null,
  };
}

function translateOWMCurrent(raw: OpenWeatherCurrentRawType): StandardWeatherType {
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

function translateOWMForecast(raw: OpenWeatherForecastRawType): StandardForecastType {
  const hourly: ForecastItemType[] = raw.list.slice(0, 8).map((item) => ({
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

  const dayMap = new Map<string, typeof raw.list>();
  for (const item of raw.list) {
    const day = new Date(item.dt * 1000).toDateString();
    if (!dayMap.has(day)) dayMap.set(day, []);
    dayMap.get(day)!.push(item);
  }

  const daily: DailyForecastItemType[] = Array.from(dayMap.entries()).slice(0, 5).map(([, items]) => {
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

function translateOWMAirQuality(raw: OpenWeatherAirPollutionRawType): StandardAirQualityType {
  const item = raw.list[0];
  const aqiValue = item.main.aqi; 
  const usAqi = aqiValue * 50; 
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
