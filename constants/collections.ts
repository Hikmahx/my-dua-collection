import type { CollectionIconKey } from '@/components/icons/collection-icons'
import type { AppLanguageCode } from '@/constants/languages'
import { data, type SpecialCollection } from '@/data'
import { getLocalizedData } from '@/lib/localized-data'

export interface CollectionDef {
  id: string
  name: string
  iconKey: CollectionIconKey
  isUserCreated?: boolean
  /**
   * The duas of a collection the user made, in the order they are shown. Pre-made collections have
   * no list: their duas are the ones that name the collection in their `collection`.
   */
  duaIds?: string[]
  /** Id of the user who shared this collection. Missing (or null) when the user made it themselves. */
  sharedBy?: string | null
  /**
   * When the user last changed this collection (ISO 8601, UTC): made, renamed, its duas added, removed or reordered.
   * Set by the data layer. Missing on pre-made collections, which are never synced. Sync keeps the copy with the
   * later time (see "Sync" in DATA.md).
   */
  updatedAt?: string
}

/** Collection definitions: collection id -> display name and icon, in English. Used for home grid. Read from data/collection.json. */
export const COLLECTION_DEFS: CollectionDef[] = data.collections

/**
 * The collections of the special occasions (Ramadan, Dhul Hijjah...), in English, read from data/special.json. Home pins one while its
 * occasion is on (see lib/special-occasions.ts); they are not in COLLECTION_DEFS, so they never show in the pickers or
 * count as taken names. Like the ones the user makes, they list their duas (`duaIds`).
 */
export const SPECIAL_COLLECTIONS: SpecialCollection[] = data.special.flatMap((occasion) => occasion.collection ?? [])

/** A special occasion's collection by id, with its name in `language`. */
export const getSpecialCollection = (id: string, language?: AppLanguageCode) =>
  getLocalizedData(language).specialCollections.find((collection) => collection.id === id)

/** A collection the user made (or received). The only kind that can be edited or deleted. */
export type UserCollection = CollectionDef & { isUserCreated: true; duaIds: string[] }

/**
 * Display name of a collection id, in the app language for the pre-made ones. Pass the user's own collections to find
 * theirs too (their names are never translated). Unknown ids are shown as they are.
 */
export const getCollectionName = (id: string, userCollections: CollectionDef[] = [], language?: AppLanguageCode) =>
  getLocalizedData(language).collections.find((c) => c.id === id)?.name ??
  getSpecialCollection(id, language)?.name ??
  userCollections.find((c) => c.id === id)?.name ??
  id

/** Longest name a collection the user makes can have (the add-dua form, the sidebar and Edit collection). */
export const MAX_COLLECTION_NAME_LENGTH = 40

/** Icon of a collection created from the add-dua form or the Dua screen's sidebar. */
export const NEW_COLLECTION_ICON_KEY: CollectionIconKey = 'journal'
