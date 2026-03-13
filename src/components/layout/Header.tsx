import { ThemeToggle } from '@/src/components/controls/ThemeToggle';
import { UnitToggle } from '@/src/components/controls/UnitToggle';
import { SearchBar } from '@/src/components/search/SearchBar';
import { Cloud } from 'lucide-react';

export function Header() {
  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/80 backdrop-blur-lg">
      <div className="max-w-5xl mx-auto px-3 sm:px-6">
        <div className="flex items-center justify-between h-12 sm:h-14 gap-3 sm:gap-4">
          {/* Logo */}
          <div className="flex items-center gap-1.5 shrink-0 flex-1">
            <Cloud className="h-4 w-4 text-foreground" strokeWidth={1.5} />
            <span className="text-xs font-semibold tracking-tight text-foreground hidden sm:inline">
              Weather
            </span>
          </div>

          {/* Search */}
          <div className="w-full max-w-md mx-auto">
            <SearchBar />
          </div>

          {/* Controls */}
          <div className="flex items-center justify-end gap-1.5 sm:gap-2 shrink-0 flex-1">
            <UnitToggle />
            <ThemeToggle />
          </div>
        </div>
      </div>
    </header>
  );
}
