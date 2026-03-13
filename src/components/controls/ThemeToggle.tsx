import { Sun, Moon } from 'lucide-react';
import { Button } from '@/src/components/ui/button';
import { useWeatherStore } from '@/src/store/weather-store';

export function ThemeToggle() {
  const { theme, toggleTheme } = useWeatherStore();

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={toggleTheme}
      aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
      className="relative overflow-hidden"
    >
      <Sun
        className={`h-4 w-4 transition-all duration-300 ${
          theme === 'dark' ? 'rotate-90 scale-0 opacity-0' : 'rotate-0 scale-100 opacity-100'
        }`}
        style={{ position: theme === 'dark' ? 'absolute' : 'relative' }}
      />
      <Moon
        className={`h-4 w-4 transition-all duration-300 ${
          theme === 'dark' ? 'rotate-0 scale-100 opacity-100' : '-rotate-90 scale-0 opacity-0'
        }`}
        style={{ position: theme === 'light' ? 'absolute' : 'relative' }}
      />
    </Button>
  );
}
