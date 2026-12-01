import type { CollectionIconKey } from '@/components/icons/collection-icons'
import type { UserCollection } from '@/constants/collections'
import { data, type Share, type ShareStatus, type User } from '@/data'
import { getAllCollections, getDuasInCollection, isCollectionNameTaken, normalizeCollectionName } from '@/lib/collection-utils'
import { createDuaId } from '@/lib/dua-utils'
import { buildSharedCollectionCopy, buildSharedDuaCopy } from '@/lib/share-rules'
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

/** The dua or collection a share points to, read for showing and for copying. */
export type SharedItem = { type: 'dua'; dua: Dua } | SharedCollectionItem

/**
 * The duas a share can point to: the user's library, plus the sample duas of data/. With only dummy data, the
 * sender's items are the ones in dua.json; with a backend, the share carries the sender's item and this goes away.
 */
function duaPool(duas: Dua[]): Dua[] {
  const known = new Set(duas.map((dua) => dua.id))
  return [...duas, ...data.duas.filter((dua) => !known.has(dua.id)).map((dua) => ({ ...dua, isFavorite: false }))]
}

/** The dua or collection of a share, or null when it cannot be found (or a collection has no duas left). */
export function resolveSharedItem(share: Share, duas: Dua[], userCollections: UserCollection[]): SharedItem | null {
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

export const newestFirst = (a: Share, b: Share) => (a.createdAt < b.createdAt ? 1 : a.createdAt > b.createdAt ? -1 : 0)

/** The shares waiting for `userId` to answer, newest first. */
export const getInbox = (shares: readonly Share[], userId: string): Share[] =>
  shares.filter((share) => share.recipientId === userId && share.status === 'pending').sort(newestFirst)

/** Every share `userId` sent, newest first. */
export const getSentShares = (shares: readonly Share[], userId: string): Share[] =>
  shares.filter((share) => share.senderId === userId).sort(newestFirst)

/** The order the Sent shares view lists the answers in. */
export const SENT_STATUS_ORDER: readonly ShareStatus[] = ['pending', 'accepted', 'declined']

export const findUser = (users: readonly User[], id: string): User | undefined => users.find((user) => user.id === id)

/**
 * A name for a shared collection that is free: "Morning" becomes "Morning (2)", then "(3)", and so on. The
 * suggestion for the name check, kept within `maxLength`.
 */
export function suggestCollectionName(name: string, userCollections: UserCollection[], maxLength: number): string {
  const base = normalizeCollectionName(name)
  for (let n = 2; n < 100; n += 1) {
    const suffix = ` (${n})`
    const candidate = `${base.slice(0, Math.max(1, maxLength - suffix.length)).trimEnd()}${suffix}`
    if (!isCollectionNameTaken(candidate, userCollections)) return candidate
  }
  return base
}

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

/**
 * Only duas the user made (or received and kept) can be sent to kindred. A built-in dua is in every copy of the
 * app already, so sending it would add nothing. It can still be shared outside the app (picture, text, socials).
 * For a collection the same rule is `isEditableCollection`: pre-made collections cannot be sent to kindred.
 */
export const canShareDuaWithKindred = (dua: Dua): boolean => dua.origin !== 'builtin'
