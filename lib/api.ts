import { requireSupabase } from '@/lib/supabase'

const API_URL = process.env.EXPO_PUBLIC_AUTH_API_URL?.replace(/\/$/, '')

/** The API answered with an error status. */
export class ApiError extends Error {
  constructor(readonly status: number) {
    super(`HTTP ${status}`)
  }
}

/** The header that signs a request with the Supabase access token. Throws when nobody is signed in. */
export async function authHeader() {
  const { data } = await requireSupabase().auth.getSession()
  if (!data.session) throw new Error('Not signed in')
  return { Authorization: `Bearer ${data.session.access_token}` }
}

/** A request to the account API, signed with the Supabase access token. Throws when it did not work. */
export async function apiRequest<T>(method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE', path: string, body?: object): Promise<T> {
  if (!API_URL) throw new Error('EXPO_PUBLIC_AUTH_API_URL is not set')
  const response = await fetch(`${API_URL}/api${path}`, {
    method,
    headers: {
      ...(await authHeader()),
      ...(body && { 'Content-Type': 'application/json' }),
    },
    ...(body && { body: JSON.stringify(body) }),
  })
  if (!response.ok) throw new ApiError(response.status)
  return (response.status === 204 ? undefined : await response.json()) as T
}
