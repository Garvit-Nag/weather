import type { ReactNode } from 'react';
import type { StandardWeather, StandardForecast, StandardAirQuality } from './weather-types';

export interface DetailItemProps {
  icon: ReactNode;
  label: string;
  value: string;
}

export interface CurrentWeatherProps {
  data: StandardWeather;
}

export interface ForecastProps {
  data: StandardForecast;
}

export interface AirPollutionProps {
  data: StandardAirQuality;
}

export interface WeatherDashboardProps {
  lat: number;
  lon: number;
}
