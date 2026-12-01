import { FALLBACK_PORTFOLIO } from '../data/fallbackPortfolio';
import type {
  ContactPayload,
  ContactResponse,
  PortfolioData,
  ProfileUpdatePayload,
  ProjectCreatePayload,
  StoredContactMessage,
} from '../types/portfolio';

const API_BASE = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/$/, '') || '';

function apiUrl(path: string): string {
  return `${API_BASE}${path}`;
}

export async function fetchPortfolio(): Promise<{ data: PortfolioData; latencyMs: number }> {
  const start = performance.now();
  try {
    const res = await fetch(apiUrl('/api/portfolio'));
    if (!res.ok) {
      return { data: FALLBACK_PORTFOLIO, latencyMs: Math.round(performance.now() - start) };
    }
    const data: PortfolioData = await res.json();
    return { data, latencyMs: Math.round(performance.now() - start) };
  } catch {
    return { data: FALLBACK_PORTFOLIO, latencyMs: Math.round(performance.now() - start) };
  }
}

export async function probeEndpoint(path: string): Promise<{
  status: number;
  latencyMs: number;
  payload: unknown;
}> {
  const start = performance.now();
  const res = await fetch(apiUrl(path));
  const payload = await res.json();
  return {
    status: res.status,
    latencyMs: Math.round(performance.now() - start),
    payload,
  };
}

export async function submitContact(payload: ContactPayload): Promise<ContactResponse> {
  const res = await fetch(apiUrl('/api/contact'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: 'Validation error' }));
    throw new Error(typeof err.detail === 'string' ? err.detail : 'Please check your input fields.');
  }
  return res.json();
}

// ---------------- ADMIN API CLIENT ----------------

export async function adminLogin(passcode: string): Promise<string> {
  const res = await fetch(apiUrl('/api/admin/login'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ passcode }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: 'Invalid passcode' }));
    throw new Error(err.detail || 'Authentication failed');
  }
  const data = await res.json();
  return data.access_token;
}

export async function adminFetchMessages(token: string): Promise<StoredContactMessage[]> {
  const res = await fetch(apiUrl('/api/admin/messages'), {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error('Unauthorized or session expired');
  return res.json();
}

export async function adminToggleMessageRead(
  token: string,
  msgId: string
): Promise<StoredContactMessage> {
  const res = await fetch(apiUrl(`/api/admin/messages/${msgId}`), {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error('Failed to update message');
  return res.json();
}

export async function adminDeleteMessage(token: string, msgId: string): Promise<void> {
  const res = await fetch(apiUrl(`/api/admin/messages/${msgId}`), {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error('Failed to delete message');
}

export async function adminUpdateProfile(
  token: string,
  payload: ProfileUpdatePayload
): Promise<PortfolioData> {
  const res = await fetch(apiUrl('/api/admin/profile'), {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error('Failed to update profile');
  return res.json();
}

export async function adminAddProject(
  token: string,
  payload: ProjectCreatePayload
): Promise<PortfolioData> {
  const res = await fetch(apiUrl('/api/admin/projects'), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error('Failed to add project');
  return res.json();
}

export async function adminDeleteProject(
  token: string,
  projectId: string
): Promise<PortfolioData> {
  const res = await fetch(apiUrl(`/api/admin/projects/${projectId}`), {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error('Failed to delete project');
  return res.json();
}
