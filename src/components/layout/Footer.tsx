export function Footer() {
  return (
    <footer className="border-t border-border mt-auto">
      <div className="max-w-5xl mx-auto px-3 sm:px-6 py-3">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-1.5 text-[10px] text-muted-foreground/50">
          <p>
            <a href="https://openweathermap.org" target="_blank" rel="noopener noreferrer" className="hover:text-muted-foreground transition-colors">OpenWeatherMap</a>
            {' · '}
            <a href="https://www.weatherapi.com" target="_blank" rel="noopener noreferrer" className="hover:text-muted-foreground transition-colors">WeatherAPI</a>
            {' · '}
            <a href="https://open-meteo.com" target="_blank" rel="noopener noreferrer" className="hover:text-muted-foreground transition-colors">Open-Meteo</a>
          </p>
          <p>Multi-source · Freshness fallback</p>
        </div>
      </div>
    </footer>
  );
}
