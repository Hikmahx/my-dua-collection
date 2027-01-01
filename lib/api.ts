import { requireSupabase } from '@/lib/supabase'

const API_URL = process.env.EXPO_PUBLIC_AUTH_API_URL?.replace(/\/$/, '')

/** The API answered with an error status. */
export class ApiError extends Error {
  constructor(readonly status: number) {
    super(`HTTP ${status}`)
  }
}

/** A request to the account API, signed with the Supabase access token. Throws when it did not work. */
export async function apiRequest<T>(method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE', path: string, body?: object): Promise<T> {
  if (!API_URL) throw new Error('EXPO_PUBLIC_AUTH_API_URL is not set')
  const { data } = await requireSupabase().auth.getSession()
  if (!data.session) throw new Error('Not signed in')

  const response = await fetch(`${API_URL}/api${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${data.session.access_token}`,
      ...(body && { 'Content-Type': 'application/json' }),
    },
    ...(body && { body: JSON.stringify(body) }),
  })
  if (!response.ok) throw new ApiError(response.status)
  return (response.status === 204 ? undefined : await response.json()) as T
}
