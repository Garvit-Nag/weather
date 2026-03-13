import { API_TIMEOUT_MS } from '@/src/lib/weather-constants';

/* ── Generic fetch wrapper with timeout and error handling ── */

export class ApiError extends Error {
  status?: number;
  source?: string;

  constructor(message: string, status?: number, source?: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.source = source;
  }
}

export async function apiFetch<T>(url: string, source?: string): Promise<T> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), API_TIMEOUT_MS);

  try {
    const response = await fetch(url, { signal: controller.signal });

    if (!response.ok) {
      throw new ApiError(
        `API request failed: ${response.status} ${response.statusText}`,
        response.status,
        source,
      );
    }

    const data = await response.json();
    return data as T;
  } catch (error) {
    if (error instanceof ApiError) throw error;

    if (error instanceof DOMException && error.name === 'AbortError') {
      throw new ApiError(`Request to ${source || 'API'} timed out`, 408, source);
    }

    throw new ApiError(
      `Failed to fetch from ${source || 'API'}: ${(error as Error).message}`,
      undefined,
      source,
    );
  } finally {
    clearTimeout(timeout);
  }
}
