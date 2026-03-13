import { useState, useRef, useEffect, useTransition } from 'react';
import { Search, MapPin } from 'lucide-react';
import { Input } from '@/src/components/ui/input';
import { useCitySearch } from '@/src/hooks/useWeather';
import type { GeocodingResultType } from '@/src/types/weather-types';
import { useWeatherStore } from '@/src/store/weather-store';

export function SearchBar() {
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const { setCoords, setCity } = useWeatherStore();

  const [isPending, startTransition] = useTransition();

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const nextQuery = e.target.value;
    setQuery(nextQuery);
    setIsOpen(true);
    startTransition(() => {
      setDebouncedQuery(nextQuery);
    });
  };

  const { data: results, isLoading } = useCitySearch(debouncedQuery);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleDocumentClick(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleDocumentClick);
    return () => document.removeEventListener('mousedown', handleDocumentClick);
  }, []);

  const handleSelect = async (result: GeocodingResultType) => {
    setCoords({ lat: result.lat, lon: result.lon });
    const cityLabel = result.state
      ? `${result.name}, ${result.state}, ${result.country}`
      : `${result.name}, ${result.country}`;
    setCity(cityLabel);
    setQuery('');
    setIsOpen(false);
  };

  return (
    <div ref={containerRef} className="relative w-full">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
        <Input
          type="text"
          placeholder="Search city..."
          value={query}
          onChange={handleInputChange}
          onFocus={() => query.length >= 2 && setIsOpen(true)}
          className="pl-9 h-8 text-xs bg-muted/50"
        />
      </div>

      {isOpen && debouncedQuery.length >= 2 && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-popover border border-border shadow-lg z-50 max-h-60 overflow-auto">
          {(isLoading || isPending) && (
            <div className="px-3 py-2 text-xs text-muted-foreground">Searching...</div>
          )}
          {results && results.length === 0 && (
            <div className="px-3 py-2 text-xs text-muted-foreground">No results found</div>
          )}
          {results?.map((result, i) => (
            <button
              key={`${result.lat}-${result.lon}-${i}`}
              onClick={() => handleSelect(result)}
              className="w-full text-left px-3 py-2 text-xs hover:bg-accent transition-colors flex items-center gap-2"
            >
              <MapPin className="h-3 w-3 text-muted-foreground shrink-0" />
              <span className="text-foreground">{result.name}</span>
              {result.state && (
                <span className="text-muted-foreground">{result.state},</span>
              )}
              <span className="text-muted-foreground">{result.country}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
