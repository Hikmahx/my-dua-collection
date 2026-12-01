import { COLLECTION_DEFS, NEW_COLLECTION_ICON_KEY, type UserCollection } from '@/constants/collections'
import { normalizeCollectionName } from '@/lib/collection-utils'
import AsyncStorage from '@react-native-async-storage/async-storage'

const COLLECTIONS_KEY = 'collections:v1'

/**
 * Turns what was saved into valid collections, dropping what is not usable: no id or name, an id
 * that a pre-made collection or an earlier saved one already has, ids of duas that are not text, and
 * a collection with no duas (a collection cannot exist without a dua, so an empty one left behind by
 * an interrupted save or an older version is cleaned up here).
 * Returns null when it is not a list at all.
 */
export function sanitizeCollections(value: unknown): UserCollection[] | null {
  if (!Array.isArray(value)) return null
  const taken = new Set(COLLECTION_DEFS.map((collection) => collection.id))
  const result: UserCollection[] = []
  for (const item of value) {
    if (!item || typeof item !== 'object') continue
    const { id, name, iconKey, duaIds, sharedBy } = item as Record<string, unknown>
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

export async function saveCollections(collections: UserCollection[]) {
  try {
    await AsyncStorage.setItem(COLLECTIONS_KEY, JSON.stringify(collections))
  } catch {
    // not critical – the collections still live in memory for this session
  }
}
