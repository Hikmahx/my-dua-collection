import type { Share } from '@/data/types'

/**
 * The shares that belong in the notification centre. They are worked out from the shares themselves (the `kindred`
 * slice), not copied into the centre, so they are always up to date and a share is never listed twice:
 * - `received`: someone sent the user a dua, collection or list (it shows in Shared with you while it waits for an answer)
 * - `accepted`: someone accepted what the user sent (it shows in Sent shares)
 * A decline is not announced to the sender; it only shows in Sent shares.
 */
export type ShareEventKind = 'received' | 'accepted'

export interface ShareEvent {
  /** Stable for the same event (e.g. `share-received:<share id>`), which is how read and cleared are remembered. */
  id: string
  kind: ShareEventKind
  share: Share
  /** When it happened (ISO date): when the share was sent, or when it was accepted. */
  at: string
}

/** The events of `userId`'s shares, newest first, leaving out the ones at or before `clearedAt` (Clear all). */
export function getShareEvents(shares: readonly Share[], userId: string, clearedAt: string | null = null): ShareEvent[] {
  const events: ShareEvent[] = []
  for (const share of shares) {
    if (share.senderId === share.recipientId) continue
    if (share.recipientId === userId) events.push({ id: `share-received:${share.id}`, kind: 'received', share, at: share.createdAt })
    if (share.senderId === userId && share.status === 'accepted') {
      events.push({ id: `share-accepted:${share.id}`, kind: 'accepted', share, at: share.respondedAt ?? share.createdAt })
    }
  }
  return events.filter((event) => !clearedAt || event.at > clearedAt).sort((a, b) => (a.at < b.at ? 1 : a.at > b.at ? -1 : 0))
}
