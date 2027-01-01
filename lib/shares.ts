import type { CollectionIconKey } from '@/components/icons/collection-icons'
import type { UserCollection } from '@/constants/collections'
import type { JournalDua, JournalList, NamedJournalList } from '@/constants/journal'
import { data, type Share, type ShareSnapshot, type ShareStatus, type ShareTarget, type SnapshotDua } from '@/data'
import { getAllCollections, getDuasInCollection } from '@/lib/collection-utils'
import type { PersonCard } from '@/lib/kindred'
import { suggestFreeName } from '@/lib/names'
import { createDuaId } from '@/lib/dua-utils'
import { buildSharedCollectionCopy, buildSharedDuaCopy } from '@/lib/share-rules'
import type { TranslationKey } from '@/locales'
import { isBuiltInDuaId, type Dua } from '@/redux/reducers/duasSlice'

/**
 * What the screens that receive shares need (the rules of "Sharing" in DATA.md): the inbox, the sent list, finding
 * the dua or collection a share points to, and making the recipient's own copy when they accept. The answers
 * themselves (`respondToShare`, the duplicate checks) are in lib/share-rules.ts. Nothing here knows about a screen.
 */

export type SharedCollectionItem = {
  type: 'collection'
  id: string
  name: string
  iconKey: CollectionIconKey
  duas: Dua[]
}

export type SharedJournalItem = {
  type: 'journal'
  id: string
  name: string
  duas: JournalDua[]
}

/** The dua, collection or Dua journal list a share points to, read for showing and for copying. */
export type SharedItem = { type: 'dua'; dua: Dua } | SharedCollectionItem | SharedJournalItem

/**
 * The duas a share can point to: the user's library, plus the sample duas of data/. With only dummy data, the
 * sender's items are the ones in dua.json; with a backend, the share carries the sender's item and this goes away.
 */
function duaPool(duas: Dua[]): Dua[] {
  const known = new Set(duas.map((dua) => dua.id))
  return [...duas, ...data.duas.filter((dua) => !known.has(dua.id)).map((dua) => ({ ...dua, isFavorite: false }))]
}

/** The sender's copy as the app shows it. Ids of added duas are stand-ins: accepting gives them new ones. */
function fromSnapshot(share: Share, snapshot: ShareSnapshot, duas: Dua[]): SharedItem | null {
  const toDua = (dua: SnapshotDua, id: string) =>
    ({ ...dua, id, translations: dua.translations ?? {}, tags: dua.tags ?? [], collection: [], isFavorite: false }) as unknown as Dua

  if (snapshot.type === 'dua') return { type: 'dua', dua: toDua(snapshot.dua, share.targetId) }
  if (snapshot.type === 'journal') {
    const lines = snapshot.journal.duas.map((dua, index) => ({ id: `${share.id}-${index}`, text: dua.text }))
    return { type: 'journal', id: share.targetId, name: snapshot.journal.name, duas: lines }
  }
  const pool = duaPool(duas)
  const list = snapshot.duas.flatMap((item, index) => {
    if ('dua' in item) return [toDua(item.dua, `${share.id}-${index}`)]
    const builtIn = pool.find((dua) => dua.id === item.builtinId)
    return builtIn ? [builtIn] : []
  })
  const { name, iconKey } = snapshot.collection
  return list.length > 0 ? { type: 'collection', id: share.targetId, name, iconKey: iconKey as CollectionIconKey, duas: list } : null
}

/** The dua or collection of a share, or null when it cannot be found (or a collection has no duas left). */
export function resolveSharedItem(
  share: Share,
  duas: Dua[],
  userCollections: UserCollection[],
  journalLists: NamedJournalList[] = [],
): SharedItem | null {
  if (share.snapshot) return fromSnapshot(share, share.snapshot, duas)
  if (share.type === 'journal') {
    const list = journalLists.find((item) => item.id === share.targetId)
    return list && list.duas.length > 0 ? { type: 'journal', id: list.id, name: list.name, duas: list.duas } : null
  }
  const pool = duaPool(duas)
  if (share.type === 'dua') {
    const dua = pool.find((item) => item.id === share.targetId)
    return dua ? { type: 'dua', dua } : null
  }
  const definition = getAllCollections(userCollections).find((collection) => collection.id === share.targetId)
  if (!definition) return null
  const list = getDuasInCollection(definition.id, pool, userCollections)
  return list.length > 0 ? { type: 'collection', id: definition.id, name: definition.name, iconKey: definition.iconKey, duas: list } : null
}

/** The dua's title or the collection's or list's name, or null when it cannot be found. */
export const sharedItemTitle = (item: SharedItem | null): string | null => (!item ? null : item.type === 'dua' ? item.dua.title : item.name)

/** The texts of each kind of share: what the sender \"sent you\" (inbox), what is missing when it cannot be found, and the Sent shares line. */
export const SHARE_TEXT_KEYS: Record<ShareTarget, { sent: TranslationKey; unavailable: TranslationKey; toPerson: TranslationKey }> = {
  dua: { sent: 'inbox.sentDua', unavailable: 'inbox.unavailableDua', toPerson: 'sent.toPersonDua' },
  collection: { sent: 'inbox.sentCollection', unavailable: 'inbox.unavailableCollection', toPerson: 'sent.toPersonCollection' },
  journal: { sent: 'inbox.sentJournal', unavailable: 'inbox.unavailableJournal', toPerson: 'sent.toPersonJournal' },
}

export const newestFirst = (a: Share, b: Share) => (a.createdAt < b.createdAt ? 1 : a.createdAt > b.createdAt ? -1 : 0)

/** The shares waiting for `userId` to answer, newest first. */
export const getInbox = (shares: readonly Share[], userId: string): Share[] =>
  shares.filter((share) => share.recipientId === userId && share.status === 'pending').sort(newestFirst)

/** Every share `userId` sent, newest first. */
export const getSentShares = (shares: readonly Share[], userId: string): Share[] =>
  shares.filter((share) => share.senderId === userId).sort(newestFirst)

/** The order the Sent shares view lists the answers in. */
export const SENT_STATUS_ORDER: readonly ShareStatus[] = ['pending', 'accepted', 'declined']

/** When a sent share last changed, which is the date Sent shares shows for it: when it was answered, or sent while it is pending. */
const lastChange = (share: Share) => share.respondedAt ?? share.createdAt

/**
 * Sent shares by answer, in the order of `SENT_STATUS_ORDER`: the latest `perStatus` of each, newest first by the date
 * shown. Empty groups are left out. Older shares are not deleted, they just are not listed.
 */
export function groupSentShares(sent: readonly Share[], perStatus: number): { status: ShareStatus; data: Share[] }[] {
  return SENT_STATUS_ORDER.map((status) => ({
    status,
    data: sent
      .filter((share) => share.status === status)
      .sort((a, b) => (lastChange(a) < lastChange(b) ? 1 : lastChange(a) > lastChange(b) ? -1 : 0))
      .slice(0, perStatus),
  })).filter((group) => group.data.length > 0)
}

export const findUser = (users: readonly PersonCard[], id: string): PersonCard | undefined => users.find((user) => user.id === id)

/** A name for a shared collection that is free: \"Morning\" becomes \"Morning (2)\", and so on (see `suggestFreeName`). */
export const suggestCollectionName = (name: string, userCollections: UserCollection[], maxLength: number): string =>
  suggestFreeName(name, getAllCollections(userCollections).map((collection) => collection.name), maxLength)

export interface ReceivedCollection {
  /** The recipient's own collection: a new id, `isUserCreated` and `sharedBy` the sender. */
  collection: UserCollection
  /** The duas that had to be copied for it (new ids, `origin: 'shared'`). Built-in duas are the same on every device, so they are referenced, not copied. */
  copies: Dua[]
}

/** The recipient's copy of a shared collection, with its duas (see "Still to decide" in DATA.md). */
export function buildReceivedCollection(item: SharedCollectionItem, senderId: string, collectionId: string, name: string): ReceivedCollection {
  const copies: Dua[] = []
  const duaIds = item.duas.map((dua) => {
    if (isBuiltInDuaId(dua.id)) return dua.id
    const copy: Dua = { ...buildSharedDuaCopy(dua, senderId, createDuaId()), isFavorite: false }
    copies.push(copy)
    return copy.id
  })
  return { collection: buildSharedCollectionCopy({ name, iconKey: item.iconKey }, senderId, collectionId, duaIds), copies }
}

/** The recipient's copy of a shared dua. It is put in the collection they choose, so it names none itself. */
export const buildReceivedDua = (dua: Dua, senderId: string): Dua => ({
  ...buildSharedDuaCopy(dua, senderId, createDuaId()),
  isFavorite: false,
})

/** The recipient's own copy of a shared Dua journal list: a new id and new ids for its lines, `sharedBy` the sender. */
export function buildReceivedJournalList(item: SharedJournalItem, senderId: string, listId: string, name: string, newDuaId: () => string): JournalList {
  return {
    id: listId,
    name,
    duas: item.duas.map((dua) => ({ id: newDuaId(), text: dua.text })),
    sharedBy: senderId,
    updatedAt: new Date().toISOString(),
  }
}
