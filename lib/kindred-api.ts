import { ApiError, apiRequest } from '@/lib/api'
import type { KindredGroup } from '@/data/types'
import type { CodeLookup, FoundUser, KindredEntry, ShareRequest } from '@/lib/kindred'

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

/** The most people one `POST /shares` takes. */
const MAX_RECIPIENTS = 50

interface Skipped {
  recipientId: string
  reason: 'self' | 'already_pending' | 'user_not_found'
}

/** Sends to everyone, 50 at a time, and says who was left out. Duas and collections must be synced first. */
export async function postShares({ type, id, journal }: ShareRequest, recipientIds: string[]): Promise<Skipped[]> {
  const skipped: Skipped[] = []
  for (let start = 0; start < recipientIds.length; start += MAX_RECIPIENTS) {
    const reply = await apiRequest<{ skipped: Skipped[] }>('POST', '/shares', {
      type,
      targetId: id,
      recipientIds: recipientIds.slice(start, start + MAX_RECIPIENTS),
      journal,
    })
    skipped.push(...reply.skipped)
  }
  return skipped
}
