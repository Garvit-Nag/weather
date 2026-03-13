import { Wind } from 'lucide-react';
import { getAqiColor, getAqiLabel } from '@/src/lib/weather-constants';
import type { AirPollutionPropsType } from '@/src/types/component-types';

interface PollutantBarPropsType {
  label: string;
  value: number;
  unit: string;
  max: number;
}

function PollutantBar({ label, value, unit, max }: PollutantBarPropsType) {
  const percentage = Math.min((value / max) * 100, 100);

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-[11px]">
        <span className="text-muted-foreground">{label}</span>
        <span className="text-foreground font-medium tabular-nums">{value.toFixed(1)} <span className="text-muted-foreground">{unit}</span></span>
      </div>
      <div className="h-[3px] bg-muted w-full overflow-hidden">
        <div
          className="h-full bg-foreground/25 transition-all duration-700 ease-out"
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}

export function AirPollution({ data }: AirPollutionPropsType) {
  return (
    <div className="fade-up fade-up-delay-4">
      <h2 className="text-[10px] uppercase tracking-[0.1em] text-muted-foreground mb-2.5 font-medium px-0.5">
        Air Quality
      </h2>
      <div className="border border-border bg-card p-4 sm:p-5 space-y-5">
        {/* AQI Display */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3">
            <Wind className="h-4 w-4 text-muted-foreground/60" />
            <span className={`text-3xl sm:text-4xl font-extralight tracking-tighter ${getAqiColor(data.aqi)}`}>
              {data.aqi}
            </span>
          </div>
          <div>
            <p className={`text-xs sm:text-sm font-medium ${getAqiColor(data.aqi)}`}>
              {getAqiLabel(data.aqi)}
            </p>
            <p className="text-[10px] text-muted-foreground/60">US EPA Index</p>
          </div>
        </div>

        {/* Pollutant bars */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
          <PollutantBar label="PM2.5" value={data.pm25} unit="μg/m³" max={75} />
          <PollutantBar label="PM10" value={data.pm10} unit="μg/m³" max={150} />
          <PollutantBar label="O₃" value={data.o3} unit="μg/m³" max={180} />
          <PollutantBar label="NO₂" value={data.no2} unit="μg/m³" max={200} />
          <PollutantBar label="SO₂" value={data.so2} unit="μg/m³" max={350} />
          <PollutantBar label="CO" value={data.co} unit="μg/m³" max={10000} />
        </div>

        <p className="text-[9px] text-muted-foreground/50 uppercase tracking-wider">
          via {data.apiSource}
        </p>
      </div>
    </div>
  );
}
