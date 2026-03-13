# Weather

A minimal, precise weather application built with React, Vite, and Zustand.

## Core Features
- **Multi-Provider Fallback**: Orchestrates seamlessly between OpenWeatherMap, WeatherAPI, and Open-Meteo to guarantee data freshness and reliable uptime.
- **Accurate Geocoding**: High-precision rapid city search with multiple backend support.
- **Modern React Elements**: Leverages React 19 `useTransition` and micro-tasks for unblocked, responsive UI interactions.
- **Strict TypeScript Setup**: Engineered with strict typing, consistent naming (Type suffix), and modular adapter patterns.
- **Preferences**: Complete theme (Dark/Light) and unit (Metric/Imperial) persistence.

## Required API Keys
To run the project with all features, configure the following keys in your `.env` file:
- `VITE_OPENWEATHER_API_KEY`
- `VITE_WEATHERAPI_KEY`
*(Note: Open-Meteo is utilized as a reliable, keyless fallback mechanism)*

## Setup & Scripts
1. `npm install`
2. `npm run dev` - Start development server
3. `npm run build` - Compile and build for production
4. `npm run lint` - Run ESLint verification
