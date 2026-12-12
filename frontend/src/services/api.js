const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api'

export function isValidMediaUrl(url) {
  if (typeof url !== 'string') return false
  const trimmed = url.trim()
  return /^https?:\/\//i.test(trimmed) || trimmed.startsWith('/')
}

async function fetchJson(endpoint, options = {}) {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, options)
  let data

  try {
    data = await response.json()
  } catch {
    if (!response.ok) {
      const error = new Error(`API request failed: ${response.status} ${response.statusText}`)
      error.status = response.status
      throw error
    }
    throw new Error('API response was not valid JSON')
  }

  if (!response.ok) {
    const error = new Error(data?.message || `API request failed: ${response.status} ${response.statusText}`)
    error.status = response.status
    throw error
  }

  return data
}

export async function fetchCategories() {
  return fetchJson('/categories?active=true')
}

export async function fetchMenuItems(filters = {}) {
  const params = new URLSearchParams()

  if (filters.category) params.set('category', filters.category)
  if (filters.available !== undefined) {
    params.set('available', String(filters.available))
  } else if (!filters.includeUnavailable) {
    params.set('available', 'true')
  }

  const query = params.toString()
  return fetchJson(`/menu-items${query ? `?${query}` : ''}`)
}

export async function fetchMedia(filters = {}) {
  const params = new URLSearchParams()

  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== '') params.set(key, value)
  })

  const query = params.toString()
  return fetchJson(`/media${query ? `?${query}` : ''}`, { cache: 'no-store' })
}

export async function fetchSectionMedia(section) {
  const media = []
  let page = 1
  let totalPages

  do {
    const response = await fetchMedia({
      ...(section ? { section } : {}),
      page,
      limit: 100,
    })

    media.push(...(response.media || []))
    totalPages = response.pagination?.totalPages || 1
    page += 1
  } while (page <= totalPages)

  return media
}

export async function fetchWebsiteMedia() {
  return fetchSectionMedia()
}

export async function fetchBranding() {
  return fetchJson('/branding')
}

export async function saveWebsiteLogo(file) {
  const formData = new FormData()
  formData.append('image', file)
  return fetchJson('/branding/logo', { method: 'PUT', credentials: 'include', body: formData })
}

export async function removeWebsiteLogo() {
  return fetchJson('/branding/logo', { method: 'DELETE', credentials: 'include' })
}

export async function saveWebsiteSettings(settings) {
  return fetchJson('/branding/settings', {
    method: 'PUT',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(settings),
  })
}

export async function submitContactMessage(contact) {
  return fetchJson('/contact', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(contact),
  })
}

export async function fetchMenuMedia() {
  return fetchSectionMedia('menu')
}

export async function uploadMedia(formData) {
  return fetchJson('/media', {
    method: 'POST',
    credentials: 'include',
    body: formData,
  })
}

export async function updateMedia(id, formData) {
  return fetchJson(`/media/${encodeURIComponent(id)}`, {
    method: 'PUT',
    credentials: 'include',
    body: formData,
  })
}

export async function deleteMedia(id) {
  return fetchJson(`/media/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    credentials: 'include',
  })
}

export async function loginAdmin(email, password) {
  return fetchJson('/admin/login', {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email, password }),
  })
}

export async function fetchCurrentAdmin() {
  return fetchJson('/admin/me', {
    credentials: 'include',
  })
}

export async function logoutAdmin() {
  return fetchJson('/admin/logout', {
    method: 'POST',
    credentials: 'include',
  })
}
