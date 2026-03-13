/* ── Standardized Weather Types ── */
/* All API responses are translated into these canonical types */

export type ApiSourceType = 'openweathermap' | 'weatherapi' | 'open-meteo';

export interface GeoLocationType {
  lat: number;
  lon: number;
  city: string;
  country: string;
  state?: string;
}

export interface StandardWeatherType {
  temp: number;           // Celsius
  feelsLike: number;      // Celsius
  tempMin: number;
  tempMax: number;
  humidity: number;       // %
  pressure: number;       // hPa
  windSpeed: number;      // m/s
  windDeg: number;        // degrees
  windGust?: number;      // m/s
  clouds: number;         // %
  visibility: number;     // meters
  description: string;
  icon: string;           // standardized icon code
  sunrise: number;        // unix timestamp
  sunset: number;         // unix timestamp
  uvi?: number;
  dewPoint?: number;
  lastUpdated: string;    // ISO timestamp — when the data was observed
  apiSource: ApiSourceType;
  city: string;
  country: string;
}

export interface ForecastItemType {
  dt: number;             // unix timestamp
  temp: number;
  tempMin: number;
  tempMax: number;
  feelsLike: number;
  humidity: number;
  pressure: number;
  windSpeed: number;
  windDeg: number;
  clouds: number;
  description: string;
  icon: string;
  pop?: number;           // probability of precipitation (0-1)
}

export interface StandardForecastType {
  hourly: ForecastItemType[];
  daily: DailyForecastItemType[];
  apiSource: ApiSourceType;
}

export interface DailyForecastItemType {
  dt: number;
  tempMin: number;
  tempMax: number;
  humidity: number;
  windSpeed: number;
  description: string;
  icon: string;
  pop?: number;
  sunrise?: number;
  sunset?: number;
}

export interface StandardAirQualityType {
  aqi: number;            // 1-5 scale (1=Good, 5=Hazardous)
  aqiLabel: string;
  pm25: number;
  pm10: number;
  co: number;
  no2: number;
  so2: number;
  o3: number;
  apiSource: ApiSourceType;
}

export interface WeatherApiResponseType {
  current: StandardWeatherType;
  forecast: StandardForecastType;
  airQuality: StandardAirQualityType | null;
}

/* ── Raw API response types (for translation layer) ── */

export interface OpenWeatherCurrentRawType {
  coord: { lon: number; lat: number };
  weather: { id: number; main: string; description: string; icon: string }[];
  main: {
    temp: number; feels_like: number; temp_min: number; temp_max: number;
    pressure: number; humidity: number;
  };
  visibility: number;
  wind: { speed: number; deg: number; gust?: number };
  clouds: { all: number };
  dt: number;
  sys: { country: string; sunrise: number; sunset: number };
  name: string;
}

export interface OpenWeatherForecastRawType {
  list: {
    dt: number;
    main: {
      temp: number; feels_like: number; temp_min: number; temp_max: number;
      pressure: number; humidity: number;
    };
    weather: { description: string; icon: string }[];
    clouds: { all: number };
    wind: { speed: number; deg: number };
    pop: number;
  }[];
}

export interface OpenWeatherAirPollutionRawType {
  list: {
    main: { aqi: number };
    components: {
      co: number; no2: number; o3: number; so2: number;
      pm2_5: number; pm10: number;
    };
  }[];
}

export interface WeatherApiRawType {
  location: {
    name: string; country: string; lat: number; lon: number;
    localtime_epoch: number; localtime: string;
  };
  current: {
    temp_c: number; feelslike_c: number; humidity: number; pressure_mb: number;
    wind_kph: number; wind_degree: number; gust_kph?: number;
    cloud: number; vis_km: number; uv: number;
    condition: { text: string; icon: string; code: number };
    last_updated_epoch: number; last_updated: string;
    air_quality?: {
      co: number; no2: number; o3: number; so2: number;
      pm2_5: number; pm10: number;
      'us-epa-index': number;
    };
  };
  forecast: {
    forecastday: {
      date_epoch: number;
      day: {
        maxtemp_c: number; mintemp_c: number; avghumidity: number;
        maxwind_kph: number; daily_chance_of_rain: number;
        condition: { text: string; icon: string; code: number };
      };
      astro: { sunrise: string; sunset: string };
      hour: {
        time_epoch: number; temp_c: number; feelslike_c: number;
        humidity: number; pressure_mb: number;
        wind_kph: number; wind_degree: number; cloud: number;
        chance_of_rain: number;
        condition: { text: string; icon: string; code: number };
      }[];
    }[];
  };
}

export interface OpenMeteoCurrentRawType {
  current: {
    time: string;
    temperature_2m: number;
    relative_humidity_2m: number;
    apparent_temperature: number;
    surface_pressure: number;
    wind_speed_10m: number;
    wind_direction_10m: number;
    wind_gusts_10m: number;
    cloud_cover: number;
    weather_code: number;
  };
  hourly: {
    time: string[];
    temperature_2m: number[];
    relative_humidity_2m: number[];
    apparent_temperature: number[];
    surface_pressure: number[];
    wind_speed_10m: number[];
    wind_direction_10m: number[];
    cloud_cover: number[];
    weather_code: number[];
    precipitation_probability: number[];
  };
  daily: {
    time: string[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    weather_code: number[];
    wind_speed_10m_max: number[];
    precipitation_probability_max: number[];
    sunrise: string[];
    sunset: string[];
  };
}

export interface OpenMeteoAirQualityRawType {
  current: {
    pm2_5: number;
    pm10: number;
    carbon_monoxide: number;
    nitrogen_dioxide: number;
    sulphur_dioxide: number;
    ozone: number;
    us_aqi: number;
    european_aqi: number;
  };
}

export interface GeocodingResultType {
  name: string;
  lat: number;
  lon: number;
  country: string;
  state?: string;
}
