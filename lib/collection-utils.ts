import { COLLECTION_DEFS, getSpecialCollection, type CollectionDef, type UserCollection } from '@/constants/collections'
import type { AppLanguageCode } from '@/constants/languages'
import { getLocalizedData } from '@/lib/localized-data'
import { createId } from '@/lib/id'
import { normalizeOrder } from '@/lib/list'
import type { TranslationKey } from '@/locales'
import { isBuiltInDuaId, type Dua } from '@/redux/reducers/duasSlice'

/** Pre-made collections (named in `language`) followed by the ones the user made. */
export const getAllCollections = (userCollections: CollectionDef[], language?: AppLanguageCode): CollectionDef[] => [
  ...getLocalizedData(language).collections,
  ...userCollections,
]

/**
 * The collections in the order the user arranged them on Home. `order` is the saved order of ids: collections missing
 * from it (new, or never arranged) go at the end, and ids of collections that are gone are dropped. Collections in
 * `pinnedIds` (the special occasion's) come first, in that order, wherever `order` puts them: they cannot be moved.
 */
export function orderCollections<T extends CollectionDef>(
  collections: T[],
  order: string[],
  pinnedIds: readonly string[] = [],
): T[] {
  const byId = new Map(collections.map((collection) => [collection.id, collection]))
  const pinned = pinnedIds.filter((id) => byId.has(id))
  const ids = normalizeOrder(
    collections.map((collection) => collection.id),
    [...pinned, ...order],
  )
  return ids.flatMap((id) => {
    const collection = byId.get(id)
    return collection ? [collection] : []
  })
}

/** Only collections the user made can be edited or deleted. */
export const isEditableCollection = (collection?: CollectionDef): collection is UserCollection =>
  !!collection?.isUserCreated && Array.isArray(collection.duaIds)

/**
 * The duas of a collection, in the order to show them.
 * - A collection the user made, and a special occasion's, list their duas themselves, in the order they chose (a dua
 *   that no longer exists is skipped).
 * - A pre-made collection holds the duas that name it in their `collection`.
 */
export function getDuasInCollection(id: string, duas: Dua[], userCollections: UserCollection[]): Dua[] {
  const own = userCollections.find((collection) => collection.id === id) ?? getSpecialCollection(id)
  if (!own?.duaIds) return duas.filter((dua) => dua.collection.includes(id))
  const byId = new Map(duas.map((dua) => [dua.id, dua]))
  return own.duaIds.map((duaId) => byId.get(duaId)).filter((dua): dua is Dua => !!dua)
}

/** A new id for a collection the user makes. It cannot clash with the readable ids of pre-made ones. */
export const createCollectionId = () => createId('user')

/** A collection name as it is saved and compared: no spaces around it, and runs of spaces made one. */
export const normalizeCollectionName = (name: string) => name.trim().replace(/\s+/g, ' ')

/**
 * True when a pre-made collection, one of the user's collections, or one of `pendingNames` already
 * has this name, ignoring case and extra spaces. The one name check for every way of naming a collection.
 */
export function isCollectionNameTaken(
  name: string,
  userCollections: CollectionDef[],
  pendingNames: string[] = [],
): boolean {
  const key = (value: string) => normalizeCollectionName(value).toLowerCase()
  const wanted = key(name)
  return getAllCollections(userCollections)
    .map((collection) => collection.name)
    .concat(pendingNames)
    .some((existing) => key(existing) === wanted)
}

/** Why a collection name cannot be used: nothing typed, or another collection already has it. */
export type CollectionNameError = 'empty' | 'taken'

/** The translation key of each name error, so every form shows the same message. */
export const COLLECTION_NAME_ERROR_KEYS = {
  empty: 'newCollection.enterName',
  taken: 'newCollection.nameTaken',
} as const satisfies Record<CollectionNameError, TranslationKey>

/**
 * The one check for a collection name typed by the user: not empty, not taken (see `isCollectionNameTaken`).
 * Returns the cleaned-up name to save, or the reason it was refused.
 */
export function validateCollectionName(
  name: string,
  userCollections: CollectionDef[],
  pendingNames: string[] = [],
): { name: string; error?: undefined } | { name?: undefined; error: CollectionNameError } {
  const cleaned = normalizeCollectionName(name)
  if (!cleaned) return { error: 'empty' }
  if (isCollectionNameTaken(cleaned, userCollections, pendingNames)) return { error: 'taken' }
  return { name: cleaned }
}

/** The pre-made collections a dua names in its `collection`. Ids that are not a pre-made collection are left out. */
export const getPremadeCollectionIds = (dua: Pick<Dua, 'collection'>): string[] =>
  dua.collection.filter((id) => COLLECTION_DEFS.some((collection) => collection.id === id))

/** True when the dua is in one of the pre-made collections, so it needs none of the user's. */
export const isInPremadeCollection = (dua: Pick<Dua, 'collection'>) => getPremadeCollectionIds(dua).length > 0

/** The ids of the user's collections that list this dua. */
export const getUserCollectionIdsOfDua = (duaId: string, userCollections: UserCollection[]): string[] =>
  userCollections.filter((collection) => collection.duaIds.includes(duaId)).map((collection) => collection.id)

/**
 * Every collection a dua is in: the pre-made ones that name it in its `collection`, and the user's
 * collections that list it. Ids that no collection has any more are left out.
 */
export function getCollectionIdsOfDua(dua: Dua, userCollections: UserCollection[]): string[] {
  return [...new Set([...getPremadeCollectionIds(dua), ...getUserCollectionIdsOfDua(dua.id, userCollections)])]
}

/**
 * The user's collections that would be left with no dua if `duaId` left every collection not in `keptIds`:
 * the ones that hold only this dua and are not kept. A collection cannot be empty, so these are deleted.
 */
export const getCollectionsLeftEmpty = (
  duaId: string,
  keptIds: string[],
  userCollections: UserCollection[],
): UserCollection[] =>
  userCollections.filter(
    (collection) => !keptIds.includes(collection.id) && collection.duaIds.length === 1 && collection.duaIds[0] === duaId,
  )

/** What deleting duas for good would do to the user's other collections (see `previewDuaDeletion`). */
export interface DuaDeletionPreview {
  /** Other collections that lose at least one of these duas. */
  otherCollections: UserCollection[]
  /** Those of them that would be left with no dua, so they are deleted too (a collection cannot be empty). */
  emptiedCollections: UserCollection[]
}

/**
 * What deleting these duas everywhere would do to the collections other than `collectionId` (the one the
 * user is looking at, which the screen reports on itself).
 */
export function previewDuaDeletion(
  duaIds: string[],
  collectionId: string,
  userCollections: UserCollection[],
): DuaDeletionPreview {
  const doomed = new Set(duaIds)
  const otherCollections = userCollections.filter(
    (collection) => collection.id !== collectionId && collection.duaIds.some((id) => doomed.has(id)),
  )
  const emptiedCollections = otherCollections.filter((collection) => collection.duaIds.every((id) => doomed.has(id)))
  return { otherCollections, emptiedCollections }
}

/**
 * Of these duas, the ones the user added that are in no other collection than `collectionId`. Taking them out
 * of it would leave them in none, which is not allowed: a dua the user added has to be in at least one collection.
 */
export function getOnlyHereDuaIds(
  duaIds: string[],
  collectionId: string,
  duas: Dua[],
  userCollections: UserCollection[],
): string[] {
  const byId = new Map(duas.map((dua) => [dua.id, dua]))
  return duaIds.filter((id) => {
    const dua = byId.get(id)
    if (!dua || isBuiltInDuaId(id) || isInPremadeCollection(dua)) return false
    return !userCollections.some((collection) => collection.id !== collectionId && collection.duaIds.includes(id))
  })
}
