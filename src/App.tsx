import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Layout } from '@/src/components/layout/Layout';
import { WeatherDashboard } from '@/src/components/weather/WeatherDashboard';
import { WelcomeScreen } from '@/src/components/weather/WelcomeScreen';
import { useWeatherStore } from '@/src/store/weather-store';
import { useGeolocation } from '@/src/hooks/useWeather';
import { useEffect } from 'react';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 2,
    },
  },
});

function WeatherApp() {
  const { coords, isLocationDenied, theme } = useWeatherStore();
  const { isLoading, error, handleRequestLocation } = useGeolocation();

  // Sync theme class to DOM
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  return (
    <Layout>
      {coords ? (
        <WeatherDashboard lat={coords.lat} lon={coords.lon} />
      ) : (
        <WelcomeScreen
          handleRequestLocation={handleRequestLocation}
          isLoading={isLoading}
          error={isLocationDenied ? error : null}
        />
      )}
    </Layout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <WeatherApp />
    </QueryClientProvider>
  );
}

export default App;
