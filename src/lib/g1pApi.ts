export interface G1PHealth {
  status: string;
  protocol: string;
  version: string;
}

export interface G1PCheckResult {
  allowed: boolean;
  decision?: string;
  reasons?: string[];
  [key: string]: unknown;
}

function endpoint(baseUrl: string, path: string): URL {
  const trimmed = baseUrl.trim();
  if (!trimmed) {
    throw new Error('Set VITE_G1P_API_BASE_URL to the deployed G1P API URL.');
  }
  let base: URL;
  try {
    base = new URL(trimmed);
  } catch {
    throw new Error('G1P API URL must be an absolute HTTP(S) URL.');
  }
  if (base.protocol !== 'https:' && base.protocol !== 'http:') {
    throw new Error('G1P API URL must use HTTP or HTTPS.');
  }
  if (base.username || base.password) {
    throw new Error('Credentials must not be embedded in the G1P API URL.');
  }
  const prefix = base.pathname.endsWith('/') ? base.pathname : `${base.pathname}/`;
  base.pathname = prefix;
  return new URL(path.replace(/^\//, ''), base);
}

async function requestJson<T>(url: URL, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(url, {
      ...init,
      headers: { Accept: 'application/json', ...init?.headers },
      signal: AbortSignal.timeout(10000),
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === 'TimeoutError') {
      throw new Error('G1P API request timed out after 10 seconds.');
    }
    throw new Error('Unable to reach the G1P API. Check the API URL, network, and CORS allowlist.');
  }
  const body = await response.text();
  let parsed: unknown;
  try {
    parsed = body ? JSON.parse(body) : {};
  } catch {
    throw new Error(`G1P API returned invalid JSON (HTTP ${response.status}).`);
  }
  if (!response.ok) {
    const message = typeof parsed === 'object' && parsed !== null && 'error' in parsed
      ? String((parsed as { error: unknown }).error)
      : `HTTP ${response.status}`;
    throw new Error(`G1P API request failed: ${message}`);
  }
  return parsed as T;
}

export function getHealth(baseUrl: string): Promise<G1PHealth> {
  return requestJson<G1PHealth>(endpoint(baseUrl, 'health'));
}

export function checkText(baseUrl: string, text: string): Promise<G1PCheckResult> {
  if (!text.trim()) throw new Error('Enter text before running a G1P safety check.');
  return requestJson<G1PCheckResult>(endpoint(baseUrl, 'g1p/check'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text }),
  });
}
