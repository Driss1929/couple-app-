export class ApiError extends Error {
  status: number;
  code?: string;
  data?: Record<string, unknown>;

  constructor(
    message: string,
    status: number,
    code?: string,
    data?: Record<string, unknown>
  ) {
    super(message);
    this.status = status;
    this.code = code;
    this.data = data;
  }
}

const ACTIVE_PARTNER_KEY = 'idriss_imane_active_partner';

export function getActivePartner(): 'idriss' | 'imane' {
  try {
    const saved = window.localStorage.getItem(ACTIVE_PARTNER_KEY);
    return saved === 'imane' ? 'imane' : 'idriss';
  } catch {
    return 'idriss';
  }
}

export function setActivePartner(username: 'idriss' | 'imane'): void {
  try {
    window.localStorage.setItem(ACTIVE_PARTNER_KEY, username);
  } catch {
    // ignore storage errors
  }
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const headers = new Headers(options.headers || {});
  headers.set('X-Requested-With', 'IdrissImaneApp');
  headers.set('X-Viewer-Username', getActivePartner());
  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const res = await fetch(path, {
    ...options,
    headers,
    credentials: 'include',
  });

  const text = await res.text();
  let parsed: Record<string, unknown> = {};
  try {
    parsed = text ? (JSON.parse(text) as Record<string, unknown>) : {};
  } catch {
    parsed = {};
  }

  if (!res.ok) {
    throw new ApiError(
      String(parsed.error || `Request failed (${res.status})`),
      res.status,
      typeof parsed.code === 'string' ? parsed.code : undefined,
      parsed
    );
  }

  return parsed as T;
}
