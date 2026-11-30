const DEFAULT_API_BASE_URL = import.meta.env.PROD
  ? 'https://e-commerce-corralon.onrender.com/api'
  : '/api';
const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || DEFAULT_API_BASE_URL).replace(/\/$/, '');

export class ApiError extends Error {
  constructor(message, status, requestId = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.requestId = requestId;
  }
}

export async function api(path, options = {}) {
  const headers = new Headers(options.headers || {});
  const method = (options.method || 'GET').toUpperCase();
  if (options.body && !(options.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers,
      credentials: 'include',
    });
  } catch (cause) {
    console.error('[api] No se pudo conectar con el servidor', {
      method,
      path,
      cause: cause instanceof Error ? cause.message : String(cause),
    });
    throw new ApiError('No pudimos conectar con el servidor. Revisá tu conexión e intentá de nuevo.', 0);
  }

  if (response.status === 204) return null;

  const contentType = response.headers.get('content-type') || '';
  const data = contentType.includes('application/json')
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    const message = typeof data === 'object' && data !== null
      ? data.mensaje || data.message || 'Ocurrió un error al procesar la solicitud.'
      : data || 'Ocurrió un error al procesar la solicitud.';
    const requestId = response.headers.get('X-Request-ID');
    const expectedAnonymousCheck = response.status === 401 && path === '/usuarios/me';
    if (!expectedAnonymousCheck) {
      console.error('[api] Solicitud fallida', {
        method,
        path,
        status: response.status,
        requestId,
        message,
      });
    }
    throw new ApiError(message, response.status, requestId);
  }

  return data;
}

export const formatPrice = (price) => new Intl.NumberFormat('es-AR', {
  style: 'currency',
  currency: 'ARS',
  maximumFractionDigits: 0,
}).format(Number(price || 0));
