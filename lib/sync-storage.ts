import { parseIso } from '@/lib/sync-meta'
import type { SavedSync } from '@/redux/reducers/syncSlice'
import AsyncStorage from '@react-native-async-storage/async-storage'

const SYNC_KEY = 'sync:v1' // { auto, wifiOnly, lastSyncedAt, cursor, ownerId, journalSynced, bannerDismissedAt }

/** Keeps only valid values from what was saved, so a damaged save can never break the sync state. */
export function sanitizeSync(value: unknown): Partial<SavedSync> {
  if (!value || typeof value !== 'object') return {}
  const saved = value as Record<string, unknown>
  const result: Partial<SavedSync> = {}
  if (typeof saved.auto === 'boolean') result.auto = saved.auto
  if (typeof saved.wifiOnly === 'boolean') result.wifiOnly = saved.wifiOnly
  result.lastSyncedAt = parseIso(saved.lastSyncedAt) ?? null
  result.cursor = typeof saved.cursor === 'string' && /^\d+$/.test(saved.cursor) ? saved.cursor : null
  result.ownerId = typeof saved.ownerId === 'string' && saved.ownerId ? saved.ownerId : null
  result.journalSynced = saved.journalSynced === true
  result.bannerDismissedAt = parseIso(saved.bannerDismissedAt) ?? null
  return result
}

/** The saved sync choices and times, or null if nothing was saved yet (=> the defaults). */
export async function loadSync(): Promise<Partial<SavedSync> | null> {
  try {
    const raw = await AsyncStorage.getItem(SYNC_KEY)
    return raw ? sanitizeSync(JSON.parse(raw)) : null
  } catch {
    return null
  }
}

export async function saveSync(sync: SavedSync) {
  try {
    await AsyncStorage.setItem(SYNC_KEY, JSON.stringify(sync))
  } catch {
    // not critical: the choices still apply for this session
  }
}
