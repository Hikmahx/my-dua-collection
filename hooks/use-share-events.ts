import { useSenderId } from '@/hooks/use-kindred'
import { useSharingBlocked } from '@/hooks/use-share-inbox'
import { getShareEvents, type ShareEvent } from '@/lib/share-notifications'
import type { RootState } from '@/redux/store'
import { useMemo } from 'react'
import { useSelector } from 'react-redux'

export type ShareNotification = ShareEvent & { read: boolean }

/** The share notifications of the signed-in user (or the sample user, see `useSenderId`), newest first, each with whether it was opened. */
export function useShareEvents(): ShareNotification[] {
  const userId = useSenderId()
  const blocked = useSharingBlocked()
  const shares = useSelector((state: RootState) => state.kindred.shares)
  const clearedAt = useSelector((state: RootState) => state.notifications.shareEventsClearedAt)
  const readIds = useSelector((state: RootState) => state.notifications.readShareEvents)

  return useMemo(() => {
    if (blocked) return []
    const read = new Set(readIds)
    return getShareEvents(shares, userId, clearedAt).map((event) => ({ ...event, read: read.has(event.id) }))
  }, [shares, userId, clearedAt, readIds, blocked])
}
