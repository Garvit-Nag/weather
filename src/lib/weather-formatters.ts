type Unit = 'metric' | 'imperial';

/* ── Temperature ── */
export function formatTemp(celsius: number, unit: Unit): string {
  if (unit === 'imperial') {
    return `${Math.round(celsius * 9 / 5 + 32)}°F`;
  }
  return `${Math.round(celsius)}°C`;
}

export function formatTempValue(celsius: number, unit: Unit): number {
  if (unit === 'imperial') {
    return Math.round(celsius * 9 / 5 + 32);
  }
  return Math.round(celsius);
}

/* ── Wind ── */
export function formatWind(ms: number, unit: Unit): string {
  if (unit === 'imperial') {
    return `${(ms * 2.237).toFixed(1)} mph`;
  }
  return `${(ms * 3.6).toFixed(1)} km/h`;
}

/* ── Wind Direction ── */
export function formatWindDirection(deg: number): string {
  const dirs = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
  return dirs[Math.round(deg / 22.5) % 16];
}

/* ── Visibility ── */
export function formatVisibility(meters: number, unit: Unit): string {
  if (unit === 'imperial') {
    return `${(meters / 1609.34).toFixed(1)} mi`;
  }
  return `${(meters / 1000).toFixed(1)} km`;
}

/* ── Pressure ── */
export function formatPressure(hPa: number): string {
  return `${Math.round(hPa)} hPa`;
}

/* ── Date/Time ── */
export function formatDate(timestamp: number): string {
  return new Date(timestamp * 1000).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

export function formatTime(timestamp: number): string {
  return new Date(timestamp * 1000).toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}

export function formatHour(timestamp: number): string {
  return new Date(timestamp * 1000).toLocaleTimeString('en-US', {
    hour: 'numeric',
    hour12: true,
  });
}

export function formatDay(timestamp: number): string {
  return new Date(timestamp * 1000).toLocaleDateString('en-US', {
    weekday: 'short',
  });
}

/* ── Relative Time ── */
export function getRelativeTime(isoString: string): string {
  const now = Date.now();
  const then = new Date(isoString).getTime();
  const diffMs = now - then;
  const diffMin = Math.floor(diffMs / 60000);

  if (diffMin < 1) return 'Just now';
  if (diffMin < 60) return `${diffMin} min ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  return `${Math.floor(diffHr / 24)}d ago`;
}

/* ── Capitalize ── */
export function capitalize(str: string): string {
  return str.replace(/\b\w/g, (c) => c.toUpperCase());
}
