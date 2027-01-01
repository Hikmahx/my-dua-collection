import { apiRequest } from '@/lib/api'
import type { PersonCard } from '@/lib/kindred'

/** The people the signed-in user has blocked, latest first. */
export const fetchBlocked = async () => (await apiRequest<{ items: { user: PersonCard }[] }>('GET', '/blocks')).items.map((item) => item.user)

/** Blocking also declines what is still waiting from that person. */
export const putBlock = (userId: string) => apiRequest<void>('PUT', `/blocks/${userId}`)

export const deleteBlock = (userId: string) => apiRequest<void>('DELETE', `/blocks/${userId}`)
