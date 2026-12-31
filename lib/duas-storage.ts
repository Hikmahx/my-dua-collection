import { getStoredSyncMeta, isStoredDuas, mergeStoredDuas, toStoredDuas, type StoredDuas } from '@/lib/dua-utils'
import { normalizeFavoriteOrder } from '@/lib/favorites'
import { BUILT_IN_DUAS, type Dua, type DuasSyncMeta } from '@/redux/reducers/duasSlice'
import AsyncStorage from '@react-native-async-storage/async-storage'

// The built-in duas are always read from dua.json (see mergeStoredDuas), so editing them needs no reset.
// Fields that are added and optional (`updatedAt`, `favoritesUpdatedAt`, `deleted`) load from older saves too.
const DUAS_KEY = 'duas' // { favoriteIds (in the user's order), userDuas, favoritesUpdatedAt?, deleted? }

/** The duas, the favorites in the order the user arranged them, and the sync bookkeeping (deleted duas, when the favorites changed). */
export interface CachedDuas extends DuasSyncMeta {
  duas: Dua[]
  favoriteOrder: string[]
}

const toCached = (stored: StoredDuas): CachedDuas => {
  const duas = mergeStoredDuas(stored, BUILT_IN_DUAS)
  return { duas, favoriteOrder: normalizeFavoriteOrder(duas, stored.favoriteIds), ...getStoredSyncMeta(stored) }
}

/** The saved favorites and added duas merged with dua.json, or null if nothing was saved yet (=> use dua.json). */
export async function loadCachedDuas(): Promise<CachedDuas | null> {
  try {
    const value = await AsyncStorage.getItem(DUAS_KEY)
    if (!value) return null
    const parsed: unknown = JSON.parse(value)
    return isStoredDuas(parsed) ? toCached(parsed) : null
  } catch {
    return null
  }
}

/** Saves only what the user changed: the favorites (in their order), the duas they added, and the sync bookkeeping. */
export async function saveCachedDuas(duas: Dua[], favoriteOrder: string[], meta?: Partial<DuasSyncMeta>): Promise<boolean> {
  try {
    await AsyncStorage.setItem(DUAS_KEY, JSON.stringify(toStoredDuas(duas, BUILT_IN_DUAS, favoriteOrder, meta)))
    return true
  } catch {
    // not critical – the data still lives in memory for this session
    return false
  }
}
