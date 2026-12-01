import type {
  ContactPayload,
  ContactResponse,
  PortfolioData,
  ProfileUpdatePayload,
  ProjectCreatePayload,
  StoredContactMessage,
} from '../types/portfolio';

export async function fetchPortfolio(): Promise<{ data: PortfolioData; latencyMs: number }> {
  const start = performance.now();
  const res = await fetch('/api/portfolio');
  if (!res.ok) {
    throw new Error(`Failed to fetch portfolio: ${res.status}`);
  }
  const data: PortfolioData = await res.json();
  return { data, latencyMs: Math.round(performance.now() - start) };
}

export async function probeEndpoint(path: string): Promise<{
  status: number;
  latencyMs: number;
  payload: unknown;
}> {
  const start = performance.now();
  const res = await fetch(path);
  const payload = await res.json();
  return {
    status: res.status,
    latencyMs: Math.round(performance.now() - start),
    payload,
  };
}

export async function submitContact(payload: ContactPayload): Promise<ContactResponse> {
  const res = await fetch('/api/contact', {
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
  const res = await fetch('/api/admin/login', {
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
  const res = await fetch('/api/admin/messages', {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error('Unauthorized or session expired');
  return res.json();
}

export async function adminToggleMessageRead(
  token: string,
  msgId: string
): Promise<StoredContactMessage> {
  const res = await fetch(`/api/admin/messages/${msgId}`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error('Failed to update message');
  return res.json();
}

export async function adminDeleteMessage(token: string, msgId: string): Promise<void> {
  const res = await fetch(`/api/admin/messages/${msgId}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error('Failed to delete message');
}

export async function adminUpdateProfile(
  token: string,
  payload: ProfileUpdatePayload
): Promise<PortfolioData> {
  const res = await fetch('/api/admin/profile', {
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
  const res = await fetch('/api/admin/projects', {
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
  const res = await fetch(`/api/admin/projects/${projectId}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error('Failed to delete project');
  return res.json();
}
