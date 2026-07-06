export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000'

export async function request(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  })

  if (!response.ok) {
    const body = await response.json().catch(() => ({}))
    throw new Error(body.detail || 'No se pudo completar la operación')
  }

  return response.status === 204 ? null : response.json()
}

export function assetUrl(path) {
  if (!path || /^https?:\/\//.test(path)) return path
  return `${import.meta.env.BASE_URL}${path.replace(/^\//, '')}`
}
