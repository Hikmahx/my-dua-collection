import { ApiError, apiRequest } from '@/lib/api'
import type { CodeLookup, FoundUser } from '@/lib/kindred'

type UserCard = Omit<FoundUser, 'lastName'> & { lastInitial?: string }

/** Asks the API whose code this is. `code` is in stored form ('BG7K3M9A'). */
export async function fetchUserByCode(code: string): Promise<CodeLookup> {
  try {
    const { lastInitial, ...user } = await apiRequest<UserCard>('GET', `/users/by-code/${code}`)
    return { status: 'found', user: { ...user, lastName: lastInitial } }
  } catch (error) {
    const status = error instanceof ApiError ? error.status : undefined
    if (status === 400) return { status: 'invalid' }
    if (status === 404) return { status: 'notFound' }
    if (status === 429) return { status: 'rateLimited' }
    return { status: 'failed' }
  }
}
