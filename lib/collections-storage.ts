import { COLLECTION_DEFS, NEW_COLLECTION_ICON_KEY, type UserCollection } from '@/constants/collections'
import { normalizeCollectionName } from '@/lib/collection-utils'
import { nowIso, parseIso, parseTombstones, type Tombstone } from '@/lib/sync-meta'
import AsyncStorage from '@react-native-async-storage/async-storage'

const COLLECTIONS_KEY = 'collections:v1'
const COLLECTION_ORDER_KEY = 'collection-order:v1' // string[]: the ids of every collection, in the order shown on Home
const COLLECTION_DELETED_KEY = 'collection-deleted:v1' // { id, deletedAt }[]: collections the user deleted, until sync has told the server

/**
 * Turns what was saved into valid collections, dropping what is not usable: no id or name, an id
 * that a pre-made collection or an earlier saved one already has, ids of duas that are not text, and
 * a collection with no duas (a collection cannot exist without a dua, so an empty one left behind by
 * an interrupted save or an older version is cleaned up here). One saved before `updatedAt` existed gets `now` once,
 * and keeps it from then on (it is saved with the rest).
 * Returns null when it is not a list at all.
 */
export function sanitizeCollections(value: unknown, now: string = nowIso()): UserCollection[] | null {
  if (!Array.isArray(value)) return null
  const taken = new Set(COLLECTION_DEFS.map((collection) => collection.id))
  const result: UserCollection[] = []
  for (const item of value) {
    if (!item || typeof item !== 'object') continue
    const { id, name, iconKey, duaIds, sharedBy, updatedAt } = item as Record<string, unknown>
    if (typeof id !== 'string' || !id || taken.has(id)) continue
    if (typeof name !== 'string' || !normalizeCollectionName(name)) continue
    const ownDuaIds = Array.isArray(duaIds)
      ? [...new Set(duaIds.filter((duaId): duaId is string => typeof duaId === 'string'))]
      : []
    if (ownDuaIds.length === 0) continue
    taken.add(id)
    result.push({
      id,
      name: normalizeCollectionName(name),
      iconKey: (typeof iconKey === 'string' && iconKey ? iconKey : NEW_COLLECTION_ICON_KEY) as UserCollection['iconKey'],
      isUserCreated: true,
      duaIds: ownDuaIds,
      ...(typeof sharedBy === 'string' && sharedBy ? { sharedBy } : {}),
      updatedAt: parseIso(updatedAt) ?? now,
    })
  }
  return result
}

/** The collections the user made, or null if none were saved yet. */
export async function loadCollections(): Promise<UserCollection[] | null> {
  try {
    const raw = await AsyncStorage.getItem(COLLECTIONS_KEY)
    return raw ? sanitizeCollections(JSON.parse(raw)) : null
  } catch {
    return null
  }
}

export async function saveCollections(collections: UserCollection[]): Promise<boolean> {
  try {
    await AsyncStorage.setItem(COLLECTIONS_KEY, JSON.stringify(collections))
    return true
  } catch {
    // not critical – the collections still live in memory for this session
    return false
  }
}

/** The saved order of the collections on Home (ids), or null if none was saved. Anything that is not a list of ids is ignored. */
export async function loadCollectionOrder(): Promise<string[] | null> {
  try {
    const raw = await AsyncStorage.getItem(COLLECTION_ORDER_KEY)
    const value: unknown = raw ? JSON.parse(raw) : null
    return Array.isArray(value) ? value.filter((id): id is string => typeof id === 'string') : null
  } catch {
    return null
  }
}

export async function saveCollectionOrder(order: string[]) {
  try {
    await AsyncStorage.setItem(COLLECTION_ORDER_KEY, JSON.stringify(order))
  } catch {
    // not critical – the order still holds for this session
  }
}

/** The collections the user deleted and sync has not told the server about yet (empty if none were saved). */
export async function loadCollectionTombstones(): Promise<Tombstone[]> {
  try {
    const raw = await AsyncStorage.getItem(COLLECTION_DELETED_KEY)
    return raw ? parseTombstones(JSON.parse(raw)) : []
  } catch {
    return []
  }
}

export async function saveCollectionTombstones(deleted: Tombstone[]): Promise<boolean> {
  try {
    await AsyncStorage.setItem(COLLECTION_DELETED_KEY, JSON.stringify(deleted))
    return true
  } catch {
    // not critical – they still live in memory for this session
    return false
  }
}
