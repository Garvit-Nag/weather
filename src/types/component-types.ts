import type { ReactNode } from 'react';
import type { StandardWeatherType, StandardForecastType, StandardAirQualityType } from './weather-types';

export interface DetailItemPropsType {
  icon: ReactNode;
  label: string;
  value: string;
}

export interface CurrentWeatherPropsType {
  data: StandardWeatherType;
}

export interface ForecastPropsType {
  data: StandardForecastType;
}

export interface AirPollutionPropsType {
  data: StandardAirQualityType;
}

export interface WeatherDashboardPropsType {
  lat: number;
  lon: number;
}
