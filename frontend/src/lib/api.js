const BASE_URL = (import.meta.env?.VITE_API_URL || '').replace(/\/$/, '');

export async function api(path, { method = 'GET', body, token, signal } = {}) {
  const headers = {};

  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
    signal,
  });

  if (res.status === 204) {
    return null;
  }

  const data = await res.json().catch(() => null);

  if (!res.ok) {
    const backendMessage = data?.message || data?.error || res.statusText || 'Request gagal';
    const error = new Error(`${backendMessage} (Status ${res.status})`);
    error.status = res.status;
    throw error;
  }

  return data;
}
