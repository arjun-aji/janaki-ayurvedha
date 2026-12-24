export interface AdminFetchResult<T> {
  ok: boolean;
  status: number;
  data?: T;
  error?: string;
}

/**
 * Performs a CMS API request with automatic retry on transient network or 5xx errors
 * and extracts descriptive error messages for the Admin UI.
 */
export async function adminFetchJson<T>(
  url: string,
  options?: RequestInit
): Promise<AdminFetchResult<T>> {
  const maxAttempts = 2;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const res = await fetch(url, {
        cache: 'no-store',
        ...options
      });

      let parsed: (T & { error?: string }) | undefined;
      try {
        parsed = (await res.json()) as T & { error?: string };
      } catch {
        parsed = undefined;
      }

      if (res.ok) {
        return { ok: true, status: res.status, data: parsed };
      }

      // Retry transient Cloudflare/MongoDB 5xx responses once
      if (res.status >= 500 && attempt < maxAttempts) {
        await new Promise((resolve) => setTimeout(resolve, 250));
        continue;
      }

      if (res.status === 401) {
        return {
          ok: false,
          status: 401,
          error: 'Admin session expired. Please refresh and sign in again.'
        };
      }

      return {
        ok: false,
        status: res.status,
        data: parsed,
        error: parsed?.error || `Request failed (${res.status}).`
      };
    } catch {
      if (attempt < maxAttempts) {
        await new Promise((resolve) => setTimeout(resolve, 250));
        continue;
      }
      return {
        ok: false,
        status: 0,
        error: 'Network error while saving changes. Please try again.'
      };
    }
  }

  return { ok: false, status: 0, error: 'Unable to complete request.' };
}
