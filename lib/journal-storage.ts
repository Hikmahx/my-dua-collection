import { STARTER_LIST_DATE, type JournalList } from '@/constants/journal'
import { normalizeJournalText } from '@/lib/journal-utils'
import { nowIso, parseIso, parseTombstones, type Tombstone } from '@/lib/sync-meta'
import type { TranslationKey } from '@/locales'
import AsyncStorage from '@react-native-async-storage/async-storage'

const JOURNAL_KEY = 'journal:v1'
const JOURNAL_SYNC_KEY = 'journal-sync:v1' // what sync remembers beside the lists: the deletions and the reorder time

export interface JournalSyncMeta {
  deletedLists: Tombstone[]
  deletedDuas: Tombstone[]
  orderUpdatedAt?: string
  /** Ids of the lists the account had no room for at the last sync. They are only on this device. */
  unsyncedListIds: string[]
}

/**
 * Turns what was saved into valid lists: no id, a repeated id, a list with neither a name nor a pre-made name, and
 * dua lines that are not text are dropped. More than 10 lists are kept (sync can bring them). Returns null when it is not a list at all.
 * An empty list of lists is valid (the user deleted them all).
 */
export function sanitizeJournalLists(value: unknown, now: string = nowIso()): JournalList[] | null {
  if (!Array.isArray(value)) return null
  const seen = new Set<string>()
  const result: JournalList[] = []
  for (const item of value) {
    if (!item || typeof item !== 'object') continue
    const { id, name, nameKey, duas, sharedBy, updatedAt } = item as Record<string, unknown>
    if (typeof id !== 'string' || !id || seen.has(id)) continue
    const ownName = typeof name === 'string' ? normalizeJournalText(name) : ''
    const premade = typeof nameKey === 'string' && nameKey.startsWith('journal.list.') ? (nameKey as TranslationKey) : undefined
    if (!ownName && !premade) continue
    seen.add(id)
    const lines = Array.isArray(duas)
      ? duas.flatMap((dua) => {
          if (!dua || typeof dua !== 'object') return []
          const { id: duaId, text, updatedAt: duaAt } = dua as Record<string, unknown>
          return typeof duaId === 'string' && duaId && typeof text === 'string' && text.trim()
            ? [{ id: duaId, text, updatedAt: parseIso(duaAt) ?? now }]
            : []
        })
      : []
    result.push({
      id,
      ...(ownName ? { name: ownName } : { nameKey: premade }),
      duas: lines,
      ...(typeof sharedBy === 'string' && sharedBy ? { sharedBy } : {}),
      // an empty starter list that kept its name is untouched, also one saved before these were dated 1970
      updatedAt: !ownName && lines.length === 0 ? STARTER_LIST_DATE : (parseIso(updatedAt) ?? now),
    })
  }
  return result
}

/** The saved lists, or null if none were saved yet (a first launch: the pre-made lists stay). */
export async function loadJournalLists(): Promise<JournalList[] | null> {
  try {
    const raw = await AsyncStorage.getItem(JOURNAL_KEY)
    return raw ? sanitizeJournalLists(JSON.parse(raw)) : null
  } catch {
    return null
  }
}

export async function saveJournalLists(lists: JournalList[]): Promise<boolean> {
  try {
    await AsyncStorage.setItem(JOURNAL_KEY, JSON.stringify(lists))
    return true
  } catch {
    // not critical – the lists still live in memory for this session
    return false
  }
}

export async function loadJournalSyncMeta(): Promise<JournalSyncMeta> {
  let saved: Record<string, unknown> = {}
  try {
    saved = JSON.parse((await AsyncStorage.getItem(JOURNAL_SYNC_KEY)) ?? '{}') ?? {}
  } catch {
    // damaged or unreadable: start with nothing remembered
  }
  return {
    deletedLists: parseTombstones(saved.deletedLists),
    deletedDuas: parseTombstones(saved.deletedDuas),
    orderUpdatedAt: parseIso(saved.orderUpdatedAt),
    unsyncedListIds: Array.isArray(saved.unsyncedListIds) ? saved.unsyncedListIds.filter((id): id is string => typeof id === 'string') : [],
  }
}

export async function saveJournalSyncMeta(meta: JournalSyncMeta): Promise<boolean> {
  try {
    await AsyncStorage.setItem(JOURNAL_SYNC_KEY, JSON.stringify(meta))
    return true
  } catch {
    // not critical – it still lives in memory for this session
    return false
  }
}
