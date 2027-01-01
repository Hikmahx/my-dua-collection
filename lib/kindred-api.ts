import { ApiError, apiRequest } from '@/lib/api'
import type { KindredGroup } from '@/data/types'
import type { CodeLookup, FoundUser, KindredEntry } from '@/lib/kindred'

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

/** The signed-in user's saved kindred. */
export const fetchKindred = async () => (await apiRequest<{ items: KindredEntry[] }>('GET', '/kindred')).items

/** Saves the person, or replaces their groups if already saved. */
export const putKindred = (kindredId: string, groups: KindredGroup[]) =>
  apiRequest<KindredEntry>('PUT', `/kindred/${kindredId}`, { groups })

export const deleteKindred = (kindredId: string) => apiRequest<void>('DELETE', `/kindred/${kindredId}`)
