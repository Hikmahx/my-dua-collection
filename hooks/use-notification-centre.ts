import { MAX_CENTRE_ITEMS } from '@/constants/reminder-config'
import { useShareEvents } from '@/hooks/use-share-events'
import { useShareInbox } from '@/hooks/use-share-inbox'
import { useT } from '@/hooks/use-t'
import { shortName } from '@/lib/kindred'
import type { ReminderKind } from '@/lib/reminders/types'
import { SHARE_TEXT_KEYS, sharedItemTitle } from '@/lib/shares'
import type { RootState } from '@/redux/store'
import { useMemo } from 'react'
import { useSelector } from 'react-redux'

/** What an entry of the centre is about: a reminder, or someone sharing (see lib/share-notifications.ts). */
export type CentreKind = ReminderKind | 'shareReceived' | 'shareAccepted'

/** One line of the notification centre, whatever it came from. */
export interface CentreEntry {
  id: string
  kind: CentreKind
  title: string
  body: string
  /** ISO date. */
  createdAt: string
  read: boolean
  /** A reminder about a dua opens that dua. */
  duaId?: string
  /** A share notification opens the screen where the share is: Shared with you (received) or Sent shares (accepted). */
  route?: '/shared-with-you' | '/sent-shares'
}

/** Every entry of the notification centre, newest first: the reminders that were sent and the shares that came in or were accepted. */
export function useNotificationCentre(): CentreEntry[] {
  const t = useT()
  const items = useSelector((state: RootState) => state.notifications.items)
  const events = useShareEvents()
  const { resolve, userOf } = useShareInbox()

  return useMemo(() => {
    const reminders: CentreEntry[] = items.map(({ id, kind, title, body, createdAt, read, duaId }) => ({
      id,
      kind,
      title,
      body,
      createdAt,
      read,
      ...(duaId ? { duaId } : {}),
    }))
    const shares: CentreEntry[] = events.map((event) => {
      const { share } = event
      const itemTitle = sharedItemTitle(resolve(share))
      if (event.kind === 'received') {
        const sender = userOf(share.senderId)
        const name = sender ? shortName(sender) : t('inbox.unknownSender')
        return {
          id: event.id,
          kind: 'shareReceived',
          title: `${name} ${t(SHARE_TEXT_KEYS[share.type].sent)}`,
          body: itemTitle ?? t(SHARE_TEXT_KEYS[share.type].unavailable),
          createdAt: event.at,
          read: event.read,
          route: '/shared-with-you',
        }
      }
      const recipient = userOf(share.recipientId)
      return {
        id: event.id,
        kind: 'shareAccepted',
        title: t('centre.shareAccepted', { name: recipient ? shortName(recipient) : t('sent.unknownUser') }),
        body: itemTitle ?? t('sent.unavailable'),
        createdAt: event.at,
        read: event.read,
        route: '/sent-shares',
      }
    })
    return [...reminders, ...shares].sort((a, b) => (a.createdAt < b.createdAt ? 1 : a.createdAt > b.createdAt ? -1 : 0)).slice(0, MAX_CENTRE_ITEMS)
  }, [items, events, resolve, userOf, t])
}
