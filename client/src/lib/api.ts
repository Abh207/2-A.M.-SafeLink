export class ApiError extends Error {
  status: number;
  isOffline: boolean;

  constructor(message: string, status = 500, isOffline = false) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.isOffline = isOffline;
  }
}

let csrfTokenStore: string | null = null;

export function setCsrfToken(token: string | null) {
  csrfTokenStore = token;
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit & { skipCsrf?: boolean } = {}
): Promise<T> {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    throw new ApiError(
      'No mobile data or Wi-Fi connection detected. Your request was NOT sent—use Direct Call below to reach Campus Control offline.',
      0,
      true
    );
  }

  const headers = new Headers(options.headers || {});
  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  const method = (options.method || 'GET').toUpperCase();
  if (!options.skipCsrf && method !== 'GET' && method !== 'HEAD' && csrfTokenStore) {
    headers.set('x-csrf-token', csrfTokenStore);
  }

  let response: Response;
  try {
    response = await fetch(path, {
      ...options,
      headers,
      credentials: 'include',
    });
  } catch {
    throw new ApiError(
      'Unable to reach the SafeLink server. If your network is down, use the Offline Direct Call fallback immediately.',
      0,
      true
    );
  }

  const contentType = response.headers.get('content-type') || '';
  const data = contentType.includes('application/json') ? await response.json() : null;

  if (!response.ok) {
    throw new ApiError(
      (data && typeof data.error === 'string' && data.error) ||
        `Request failed with status ${response.status}`,
      response.status,
      false
    );
  }

  return data as T;
}
