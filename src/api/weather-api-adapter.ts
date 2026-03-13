import { apiFetch } from './api-client';
import { WEATHERAPI_BASE, weatherApiCodeToIcon, getAqiLabel } from '@/src/lib/weather-constants';
import type {
  WeatherApiResponseType,
  StandardWeatherType,
  StandardForecastType,
  StandardAirQualityType,
  ForecastItemType,
  DailyForecastItemType,
  WeatherApiRawType,
} from '@/src/types/weather-types';

export async function fetchWeatherApi(lat: number, lon: number): Promise<WeatherApiResponseType> {
  const key = import.meta.env.VITE_WEATHERAPI_KEY;
  if (!key) throw new Error('WeatherAPI key not configured');

  const raw = await apiFetch<WeatherApiRawType>(
    `${WEATHERAPI_BASE}/forecast.json?key=${key}&q=${lat},${lon}&days=5&aqi=yes`,
    'weatherapi',
  );

  return {
    current: translateWeatherApiCurrent(raw),
    forecast: translateWeatherApiForecast(raw),
    airQuality: raw.current.air_quality ? translateWeatherApiAirQuality(raw) : null,
  };
}

function translateWeatherApiCurrent(raw: WeatherApiRawType): StandardWeatherType {
  const firstDay = raw.forecast.forecastday[0];
  const sunriseStr = firstDay?.astro?.sunrise || '6:00 AM';
  const sunsetStr = firstDay?.astro?.sunset || '6:00 PM';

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
    windSpeed: raw.current.wind_kph / 3.6,
    windDeg: raw.current.wind_degree,
    windGust: raw.current.gust_kph ? raw.current.gust_kph / 3.6 : undefined,
    clouds: raw.current.cloud,
    visibility: raw.current.vis_km * 1000,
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

function translateWeatherApiForecast(raw: WeatherApiRawType): StandardForecastType {
  const now = Math.floor(Date.now() / 1000);
  const allHourly = raw.forecast.forecastday.flatMap((day) => day.hour);
  const futureHourly = allHourly.filter((h) => h.time_epoch > now);

  const hourly: ForecastItemType[] = futureHourly.slice(0, 8).map((h) => ({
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

  const daily: DailyForecastItemType[] = raw.forecast.forecastday.map((day) => ({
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

function translateWeatherApiAirQuality(raw: WeatherApiRawType): StandardAirQualityType {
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
