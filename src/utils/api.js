export async function apiFetch(path, options = {}) {
  const response = await fetch(path, {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    },
    ...options
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(payload.error || `Request failed (${response.status})`);
    error.status = response.status;
    throw error;
  }
  return payload;
}

export function getLocalSession() {
  try {
    const raw = localStorage.getItem('ai-directory-session');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function setLocalSession(user) {
  if (user) {
    localStorage.setItem('ai-directory-session', JSON.stringify(user));
  } else {
    localStorage.removeItem('ai-directory-session');
  }
}
