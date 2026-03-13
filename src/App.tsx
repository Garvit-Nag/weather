import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Layout } from '@/src/components/layout/Layout';
import { WeatherDashboard } from '@/src/components/weather/WeatherDashboard';
import { WelcomeScreen } from '@/src/components/weather/WelcomeScreen';
import { useWeatherStore } from '@/src/store/weatherStore';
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
  const { coords, locationDenied, theme } = useWeatherStore();
  const { loading, error, requestLocation } = useGeolocation();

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
          onRequestLocation={requestLocation}
          loading={loading}
          error={locationDenied ? error : null}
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
