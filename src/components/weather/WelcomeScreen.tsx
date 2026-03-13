import { MapPin } from 'lucide-react';
import { Button } from '@/src/components/ui/button';

interface WelcomeScreenPropsType {
  handleRequestLocation: () => void;
  isLoading: boolean;
  error?: string | null;
}

export function WelcomeScreen({ handleRequestLocation, isLoading, error }: WelcomeScreenPropsType) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[65vh] text-center px-4">
      <div className="space-y-5 max-w-sm fade-up">
        <div className="w-14 h-14 border border-border bg-card flex items-center justify-center mx-auto">
          <MapPin className="h-5 w-5 text-muted-foreground/60" strokeWidth={1.5} />
        </div>

        <div className="space-y-2">
          <h2 className="text-lg font-medium text-foreground tracking-tight">
            Weather Dashboard
          </h2>
          <p className="text-xs text-muted-foreground leading-relaxed">
            Allow location access to see your current weather,
            or search for any city above.
          </p>
        </div>

        {error && (
          <p className="text-[11px] text-destructive px-3 py-2 border border-destructive/20 bg-destructive/5">
            {error}
          </p>
        )}

        <Button
          onClick={handleRequestLocation}
          disabled={isLoading}
          variant="default"
          className="gap-2 w-full sm:w-auto"
        >
          <MapPin className="h-3.5 w-3.5" />
          {isLoading ? 'Getting location...' : 'Use My Location'}
        </Button>

        <p className="text-[10px] text-muted-foreground/40 tracking-wide">
          Or search by city name above
        </p>
      </div>
    </div>
  );
}
