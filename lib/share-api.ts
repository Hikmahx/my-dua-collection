import type { UserCollection } from '@/constants/collections'
import type { Share, ShareSnapshot, ShareStatus, ShareTarget } from '@/data/types'
import { ApiError, apiRequest } from '@/lib/api'
import type { PersonCard } from '@/lib/kindred'
import { SENT_STATUS_ORDER } from '@/lib/shares'
import { toBatches, type SyncOperation } from '@/lib/sync-push'
import type { Dua } from '@/redux/reducers/duasSlice'

interface ShareItem {
  id: string
  type: ShareTarget
  targetId: string
  status: ShareStatus
  createdAt: string
  respondedAt?: string
}

type Page<T> = { items: T[]; nextCursor?: string }

async function fetchInbox() {
  const items: (ShareItem & { sender: PersonCard; snapshot: ShareSnapshot })[] = []
  let cursor: string | undefined
  do {
    const page: Page<(typeof items)[number]> = await apiRequest('GET', cursor ? `/shares/inbox?cursor=${encodeURIComponent(cursor)}` : '/shares/inbox')
    items.push(...page.items)
    cursor = page.nextCursor
  } while (cursor)
  return items
}

/** The pending inbox, and the latest `perStatus` sent shares of each answer, with the people in them. */
export async function fetchShares(userId: string, perStatus: number): Promise<{ shares: Share[]; people: PersonCard[] }> {
  const sent = (status: ShareStatus) =>
    apiRequest<Page<ShareItem & { recipient: PersonCard }>>('GET', `/shares/sent?status=${status}&limit=${perStatus}`)

  const [received, ...pages] = await Promise.all([fetchInbox(), ...SENT_STATUS_ORDER.map(sent)])
  const sentItems = pages.flatMap((page) => page.items)
  return {
    shares: [
      ...received.map(({ sender, ...share }) => ({ ...share, senderId: sender.id, recipientId: userId })),
      ...sentItems.map(({ recipient, ...share }) => ({ ...share, senderId: userId, recipientId: recipient.id })),
    ],
    people: [...received.map((item) => item.sender), ...sentItems.map((item) => item.recipient)],
  }
}

/** 'rejected': the share is gone or was already answered. */
export type AnswerResult = 'done' | 'rejected' | 'failed'

/** Declines a share of any kind, or accepts a journal list. */
export async function postAnswer(shareId: string, answer: 'accept' | 'decline'): Promise<AnswerResult> {
  try {
    await apiRequest('POST', `/shares/${shareId}/${answer}`)
    return 'done'
  } catch (error) {
    return error instanceof ApiError && (error.status === 404 || error.status === 409) ? 'rejected' : 'failed'
  }
}

/** What accepting a dua or collection saves. */
export interface ReceivedItems {
  /** The new duas. */
  duas: Dua[]
  /** The new collection, or the one the dua goes into, as it will be. */
  collection: UserCollection
  /** That collection as it was, when it already existed. */
  previous?: UserCollection
}

type Operation = SyncOperation | { op: 'acceptShare'; shareId: string }

async function postBatch(operations: Operation[]) {
  return apiRequest<{ results: { status: string }[] }>('POST', '/library/batch', { operations })
}

/** Saves the copies and accepts the share in one go (see `POST /library/batch`). */
export async function postAcceptedCopy(shareId: string, { duas, collection, previous }: ReceivedItems): Promise<AnswerResult> {
  const now = () => new Date().toISOString()
  const put = (type: 'dua' | 'collection', item: { id: string }): SyncOperation => ({ op: 'put', type, id: item.id, data: { ...item, updatedAt: now() } })
  const puts = duas.map((dua) => put('dua', dua))
  try {
    // after a lost reply the server may have accepted it already: sending again would save a second copy
    if (!(await fetchInbox()).some((share) => share.id === shareId)) return 'rejected'
    // the server only accepts in a request that holds something from the sender, so the last dua goes with it
    for (const batch of toBatches(puts.slice(0, -1))) await postBatch(batch)
    const { results } = await postBatch([...puts.slice(-1), put('collection', collection), { op: 'acceptShare', shareId }])
    if (results[results.length - 1].status !== 'rejected') return 'done'

    // the server keeps the copies even when it rejects the share, so take them back
    const remove = (type: 'dua' | 'collection', id: string): SyncOperation => ({ op: 'delete', type, id, deletedAt: now() })
    const undo = [previous ? put('collection', previous) : remove('collection', collection.id), ...duas.map((dua) => remove('dua', dua.id))]
    for (const batch of toBatches(undo)) await postBatch(batch)
    return 'rejected'
  } catch {
    return 'failed'
  }
}
