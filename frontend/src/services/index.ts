import type { AuthResult, AuthUser, Train, TrainStatus } from '../types';

const API_URL = (
  import.meta.env.VITE_API_URL ?? 'http://localhost:3000'
).replace(/\/$/, '');

async function request<T>(
  path: string,
  options: RequestInit = {},
  token?: string,
): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  const body: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    const message =
      typeof body === 'object' &&
      body !== null &&
      'error' in body &&
      typeof body.error === 'string'
        ? body.error
        : typeof body === 'object' &&
            body !== null &&
            'message' in body &&
            typeof body.message === 'string'
          ? body.message
          : `The request failed (${response.status}).`;
    throw new Error(message);
  }

  return body as T;
}

export function login(email: string, password: string) {
  return request<AuthResult>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

export function register(input: {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
}) {
  return request<AuthResult>('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export function getCurrentUser(token: string) {
  return request<AuthUser>('/api/auth/me', {}, token);
}

export function getTrains(token: string) {
  return request<Train[]>('/api/trains', {}, token);
}

export function createTrain(
  token: string,
  input: { name: string; seatNumbers: string[] },
) {
  return request<Train>(
    '/api/trains',
    {
      method: 'POST',
      body: JSON.stringify(input),
    },
    token,
  );
}

export function updateTrain(
  token: string,
  id: string,
  input: { name?: string; status?: TrainStatus; seatCount?: number },
) {
  return request<Train>(
    `/api/trains/${id}`,
    {
      method: 'PATCH',
      body: JSON.stringify(input),
    },
    token,
  );
}

export function setTrainStatus(token: string, id: string, active: boolean) {
  return request<Train>(
    `/api/trains/${id}/${active ? 'activate' : 'deactivate'}`,
    {
      method: 'POST',
    },
    token,
  );
}

export function deleteTrain(token: string, id: string) {
  return request<void>(`/api/trains/${id}`, { method: 'DELETE' }, token);
}
