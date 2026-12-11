const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000'

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  })

  if (!res.ok) {
    const errBody = await res.json().catch(() => ({}))
    throw new Error(errBody.error || `Request failed with status ${res.status}`)
  }

  return res.json()
}

export function getHealth() {
  return request('/api/health')
}

export function getItems() {
  return request('/api/items')
}

export function createItem(payload) {
  return request('/api/items', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function deleteItem(id) {
  return request(`/api/items/${id}`, {
    method: 'DELETE',
  })
}

export function getProfile() {
  return request('/api/profile')
}

export function updateProfile(payload) {
  return request('/api/profile', {
    method: 'PUT',
    body: JSON.stringify(payload),
  })
}

export function recordPuzzleSolved() {
  return request('/api/profile/puzzle-solved', {
    method: 'POST',
  })
}

export function getCheckins() {
  return request('/api/checkins')
}

export function createCheckin(payload) {
  return request('/api/checkins', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function signupUser(payload) {
  return request('/api/auth/signup', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function loginUser(payload) {
  return request('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}
