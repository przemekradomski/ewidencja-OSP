const API_BASE_URL = (process.env.EXPO_PUBLIC_API_URL || 'http://10.0.2.2:8080/api/v1').replace(/\/+$/, '');

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

async function request(path, { method = 'GET', body, token } = {}) {
  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers: {
        Accept: 'application/json',
        ...(body ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
  } catch {
    throw new ApiError(`Nie można połączyć się z API (${API_BASE_URL}). Uruchom backend i sprawdź adres serwera.`, 0);
  }

  const contentType = response.headers.get('content-type') || '';
  const payload = contentType.includes('application/json')
    ? await response.json().catch(() => null)
    : null;

  if (!response.ok) {
    const message = payload?.message || `Serwer zwrócił błąd ${response.status}.`;
    throw new ApiError(message, response.status);
  }

  return payload;
}

export const api = {
  login: (email, password) => request('/auth/login', {
    method: 'POST',
    body: { email, password },
  }),
  me: (token) => request('/me', { token }),
  events: (token, unitId) => request(`/units/${unitId}/events`, { token }),
  createEvent: (token, unitId, event) => request(`/units/${unitId}/events`, {
    method: 'POST', token, body: event,
  }),
  vehicles: (token, unitId) => request(`/units/${unitId}/vehicles`, { token }),
  trips: (token, unitId) => request(`/units/${unitId}/trips`, { token }),
  createTrip: (token, unitId, trip) => request(`/units/${unitId}/trips`, {
    method: 'POST', token, body: trip,
  }),
  fuelCards: (token, unitId) => request(`/units/${unitId}/fuel-cards`, { token }),
  createFuelCard: (token, unitId, card) => request(`/units/${unitId}/fuel-cards`, {
    method: 'POST', token, body: card,
  }),
  workDays: (token, unitId) => request(`/units/${unitId}/work-days`, { token }),
  createWorkDay: (token, unitId, day) => request(`/units/${unitId}/work-days`, {
    method: 'POST', token, body: day,
  }),
  settlements: (token, unitId) => request(`/units/${unitId}/settlements`, { token }),
  createSettlement: (token, unitId, item) => request(`/units/${unitId}/settlements`, {
    method: 'POST', token, body: item,
  }),
};

export { API_BASE_URL };
