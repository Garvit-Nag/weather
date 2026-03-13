import { apiFetch } from './api-client';
import { OPENMETEO_BASE, OPENMETEO_AIR_BASE, WMO_CODES, normalizeAqi, getAqiLabel } from '@/src/lib/weather-constants';
import type {
  WeatherApiResponseType,
  StandardWeatherType,
  StandardForecastType,
  StandardAirQualityType,
  ForecastItemType,
  DailyForecastItemType,
  OpenMeteoCurrentRawType,
  OpenMeteoAirQualityRawType,
} from '@/src/types/weather-types';

export async function fetchOpenMeteo(lat: number, lon: number): Promise<WeatherApiResponseType> {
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
    apiFetch<OpenMeteoCurrentRawType>(
      `${OPENMETEO_BASE}/forecast?latitude=${lat}&longitude=${lon}&current=${currentParams}&hourly=${hourlyParams}&daily=${dailyParams}&timezone=auto&forecast_days=5`,
      'open-meteo',
    ),
    apiFetch<OpenMeteoAirQualityRawType>(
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

function translateOpenMeteoCurrent(raw: OpenMeteoCurrentRawType): StandardWeatherType {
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
    windSpeed: raw.current.wind_speed_10m / 3.6,
    windDeg: raw.current.wind_direction_10m,
    windGust: raw.current.wind_gusts_10m ? raw.current.wind_gusts_10m / 3.6 : undefined,
    clouds: raw.current.cloud_cover,
    visibility: 10000,
    description: wmo.description,
    icon: wmo.icon,
    sunrise: sunrise ? Math.floor(new Date(sunrise).getTime() / 1000) : 0,
    sunset: sunset ? Math.floor(new Date(sunset).getTime() / 1000) : 0,
    lastUpdated: new Date(raw.current.time).toISOString(),
    apiSource: 'open-meteo',
    city: '',
    country: '',
  };
}

function translateOpenMeteoForecast(raw: OpenMeteoCurrentRawType): StandardForecastType {
  const now = Date.now();
  const hourly: ForecastItemType[] = [];
  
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

  const daily: DailyForecastItemType[] = [];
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

function translateOpenMeteoAirQuality(raw: OpenMeteoAirQualityRawType): StandardAirQualityType {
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
