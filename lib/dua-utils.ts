import { SURAH_NAMES } from '@/constants/surah-names'
import type { UserCollection } from '@/constants/collections'
import { DEFAULT_DUA_REPEAT, FAVORITES_LIST_ID, MAX_DUA_TAG_LENGTH, MAX_DUA_TAG_WORDS, MAX_DUA_TAGS } from '@/constants/dua-config'
import { normalizeForSearch } from '@/lib/search'
import { getDuasInCollection } from '@/lib/collection-utils'
import { getFavoriteDuas, normalizeFavoriteOrder } from '@/lib/favorites'
import { createId } from '@/lib/id'
import { nowIso, parseIso, parseTombstones } from '@/lib/sync-meta'
import type { Dua, DuaContent, DuaSource, DuasSyncMeta } from '@/redux/reducers/duasSlice'

export const SOURCE_LABELS: Record<DuaSource, string> = {
  quran: 'Quran',
  hadith: 'Hadith',
}

/** Placeholder for the reference input, by selected source. */
export const REFERENCE_PLACEHOLDERS: Record<DuaSource, string> = {
  quran: '11:38',
  hadith: 'Qudsi 234',
}

const QURAN_REFERENCE = /^(\d{1,3}):(\d{1,3})(?:-(\d{1,3}))?$/

/** Quran: '21:87' or a range like '11:39-42' (surah 1-114). Hadith: any non-empty text. */
export function isValidReference(source: DuaSource, reference: string): boolean {
  const value = reference.trim()
  if (source !== 'quran') return value.length > 0

  const match = QURAN_REFERENCE.exec(value)
  if (!match) return false

  const surah = Number(match[1])
  const start = Number(match[2])
  const end = match[3] ? Number(match[3]) : start
  return surah >= 1 && surah <= 114 && start >= 1 && end >= start
}

/** The translation to show and the language it is in. */
export interface ShownTranslation {
  text: string
  language: string
}

/**
 * The translation in the chosen language. A dua that has none in it shows English, then whichever language it does have
 * (a dua added or received in another language), so `language` of the result tells which one it is.
 */
export function getShownTranslation(dua: Dua, language: string): ShownTranslation {
  if (dua.translations[language] !== undefined) return { text: dua.translations[language], language }
  if (dua.translations.en !== undefined) return { text: dua.translations.en, language: 'en' }
  const [first] = Object.entries(dua.translations)
  return first ? { text: first[1], language: first[0] } : { text: '', language }
}

/** True when the translation shown is not in the language chosen in Settings (the badge says so). */
export const isTranslationInOtherLanguage = (shown: ShownTranslation, chosen: string) => !!shown.text && shown.language !== chosen

/** The text of the translation in the chosen language, falling back as `getShownTranslation` does. */
export const getTranslation = (dua: Dua, language: string): string => getShownTranslation(dua, language).text

/** e.g. 'Quran 21:87'. Undefined when the dua has no source. */
export function formatReference(
  dua: Pick<Dua, 'source' | 'reference'>,
): string | undefined {
  if (!dua.source) return undefined
  const label = SOURCE_LABELS[dua.source]
  return dua.reference ? `${label} ${dua.reference}` : label
}

/**
 * Subtitle for a dua in lists: 'Al-Baqarah · 2:201' for the Quran, 'Hadith · Qudsi 234' for hadith.
 * Undefined when the dua has no source.
 */
export function formatSourceLine(dua: Pick<Dua, 'source' | 'reference'>): string | undefined {
  if (!dua.source) return undefined
  if (dua.source === 'quran' && dua.reference) {
    const [surah, verses] = dua.reference.split(':')
    const name = SURAH_NAMES[Number(surah) - 1]
    if (name && verses) return `${name} · ${surah}:${verses.replace('-', '–')}`
  }
  const label = SOURCE_LABELS[dua.source]
  return dua.reference ? `${label} · ${dua.reference}` : label
}

/** The surah a Quran dua is from, e.g. reference '21:87' -> 'Al-Anbiya'. */
export function getSurahName(dua: Pick<Dua, 'source' | 'reference'>): string | undefined {
  if (dua.source !== 'quran' || !dua.reference) return undefined
  return SURAH_NAMES[parseInt(dua.reference, 10) - 1]
}

/**
 * The hadith collection of a hadith dua: the text before the number in its reference,
 * e.g. 'Bukhari 6324' -> 'Bukhari', 'Qudsi 234' -> 'Qudsi'.
 */
export function getHadithName(dua: Pick<Dua, 'source' | 'reference'>): string | undefined {
  if (dua.source !== 'hadith' || !dua.reference) return undefined
  const reference = dua.reference.trim()
  const match = /^(.*?)[\s,:#.-]*\d/.exec(reference)
  return (match ? match[1] : reference).trim() || undefined
}

export type SourceFilter = { kind: 'surah' | 'hadith'; name: string }

/** The surah or the hadith collection a dua is from, when its reference says. This is the one place that decides which. */
export function getDuaSource(dua: Pick<Dua, 'source' | 'reference'>): SourceFilter | undefined {
  const surah = getSurahName(dua)
  if (surah) return { kind: 'surah', name: surah }
  const hadith = getHadithName(dua)
  return hadith ? { kind: 'hadith', name: hadith } : undefined
}

/** Identifies a source for matching and de-duplication; ignores capitals, apostrophes and hyphens like search does. */
export const sourceKey = (source: SourceFilter): string => `${source.kind}:${normalizeForSearch(source.name)}`

/** Surahs first, in Quran order, then hadith collections A-Z. */
export function compareSources(a: SourceFilter, b: SourceFilter): number {
  if (a.kind !== b.kind) return a.kind === 'surah' ? -1 : 1
  return a.kind === 'surah' ? SURAH_NAMES.indexOf(a.name) - SURAH_NAMES.indexOf(b.name) : a.name.localeCompare(b.name)
}

/** True when the dua is from the filtered surah or hadith collection. */
export function matchesSourceFilter(dua: Dua, filter: SourceFilter): boolean {
  const source = getDuaSource(dua)
  return !!source && sourceKey(source) === sourceKey(filter)
}

/** The surahs (in Quran order) and hadith collections (A-Z) found in a list of duas. */
export function listSourceNames(duas: Dua[]): { surahs: string[]; hadiths: string[] } {
  const found = new Map<string, SourceFilter>() // keeps the name as written first
  for (const dua of duas) {
    const source = getDuaSource(dua)
    if (source && !found.has(sourceKey(source))) found.set(sourceKey(source), source)
  }
  const sorted = [...found.values()].sort(compareSources)
  const namesOf = (kind: SourceFilter['kind']) => sorted.filter((source) => source.kind === kind).map((source) => source.name)
  return { surahs: namesOf('surah'), hadiths: namesOf('hadith') }
}

/** A tag as it is saved: no leading '#', one space between words, lowercase. Nothing is cut off (see isTagTooLong). */
export function cleanTag(raw: string): string {
  return raw.replace(/^#+/, '').replace(/\s+/g, ' ').trim().toLowerCase()
}

/** True when a tag has too many words or characters. '-' and '_' separate words, the same as a space. */
export const isTagTooLong = (raw: string) => {
  const tag = cleanTag(raw)
  return tag.length > MAX_DUA_TAG_LENGTH || tag.split(/[\s_-]+/).filter(Boolean).length > MAX_DUA_TAG_WORDS
}

/**
 * Adds what was typed to the tags. A comma or a new line splits it into several. Empty tags and tags already
 * there (ignoring capitals, apostrophes and hyphens) are skipped, as are tags that are too long, and nothing is added past MAX_DUA_TAGS.
 */
export function addTags(current: string[], raw: string): string[] {
  const next = [...current]
  for (const part of raw.split(/[,\u060C\n]/)) {
    const tag = cleanTag(part)
    if (!tag || isTagTooLong(tag) || next.length >= MAX_DUA_TAGS) continue
    if (next.some((other) => normalizeForSearch(other) === normalizeForSearch(tag))) continue
    next.push(tag)
  }
  return next
}

/** Tags from something the backend sent: anything that is not a list of text is dropped, the rest is cleaned. */
export function parseTags(raw: unknown): string[] {
  if (!Array.isArray(raw)) return []
  return raw.reduce<string[]>((tags, item) => (typeof item === 'string' ? addTags(tags, item) : tags), [])
}

/** The text of a dua that search looks at (use with useSearch). Tags are what let "forgiveness" find a dua titled "Dua of Yunus". */
export const duaSearchFields = (dua: Dua) => [
  dua.title,
  dua.transliteration,
  dua.arabicText,
  ...Object.values(dua.translations),
  ...(Array.isArray(dua.tags) ? dua.tags : []),
]

/**
 * Search for the collection and Favorites screens: the usual text plus the surah name and
 * the hadith name. (The Tasbih picker keeps using plain duaSearchFields.)
 */
export const duaSourceSearchFields = (dua: Dua) => [
  ...duaSearchFields(dua),
  getSurahName(dua),
  getHadithName(dua),
]

/** How many times the dua is recited: `repeat`, or the default (once). */
export const getDuaRepeat = (dua: Pick<Dua, 'repeat'>) => {
  const count = dua.repeat
  return count && count > 0 ? Math.floor(count) : DEFAULT_DUA_REPEAT
}

/** The duas of a list the Dua screen is opened from: Favorites, or a collection id. */
export const getListDuas = (
  duas: Dua[],
  listId: string | undefined,
  favoriteOrder: string[] = [],
  userCollections: UserCollection[] = [],
) =>
  listId === FAVORITES_LIST_ID
    ? getFavoriteDuas(duas, favoriteOrder)
    : listId
      ? getDuasInCollection(listId, duas, userCollections)
      : []

/** The dua as plain text, for sharing: title, Arabic, transliteration, translation and source. */
export function duaShareText(dua: Dua, language: string): string {
  return [dua.title, dua.arabicText, dua.transliteration, getTranslation(dua, language), formatSourceLine(dua)]
    .filter(Boolean)
    .join('\n\n')
}

/** A new id for a dua the user adds. */
export const createDuaId = () => createId('dua')

/**
 * What is saved on the device: only what the user changed. The built-in duas always come from
 * data/dua.json, so new or edited ones show up without clearing anything.
 */
export interface StoredDuas extends Partial<DuasSyncMeta> {
  /** Ids of every dua marked as a favorite, built-in or added, in the order the user arranged them. */
  favoriteIds: string[]
  /** The duas the user added (anything that is not `builtin`), without `isFavorite`. */
  userDuas: DuaContent[]
  // + the sync bookkeeping, optional so older saves load as they are (`favoritesUpdatedAt`, `deleted`)
}

/**
 * The part of the current duas that is worth saving. A dua counts as built-in when its id is one
 * of `builtIn` (not by its `origin` label), so it is never saved twice.
 */
export function toStoredDuas(
  duas: Dua[],
  builtIn: Dua[],
  favoriteOrder: string[] = [],
  meta?: Partial<DuasSyncMeta>,
): StoredDuas {
  const builtInIds = new Set(builtIn.map((dua) => dua.id))
  return {
    ...(meta?.favoritesUpdatedAt ? { favoritesUpdatedAt: meta.favoritesUpdatedAt } : {}),
    ...(meta?.deleted && meta.deleted.length > 0 ? { deleted: meta.deleted } : {}),
    favoriteIds: normalizeFavoriteOrder(duas, favoriteOrder),
    userDuas: duas
      .filter((dua) => dua.origin !== 'builtin' && !builtInIds.has(dua.id))
      .map((dua) => {
        const content: Partial<Dua> = { ...dua }
        delete content.isFavorite
        return content as DuaContent
      }),
  }
}

/** True when `value` has the shape `toStoredDuas` produces. */
export function isStoredDuas(value: unknown): value is StoredDuas {
  if (!value || typeof value !== 'object') return false
  const { favoriteIds, userDuas } = value as Partial<StoredDuas>
  return (
    Array.isArray(favoriteIds) &&
    favoriteIds.every((id) => typeof id === 'string') &&
    Array.isArray(userDuas) &&
    userDuas.every((dua) => !!dua && typeof dua === 'object' && typeof dua.id === 'string')
  )
}

/** The sync bookkeeping in a save, tidied: a date that is not usable is dropped, and so is a bad tombstone. */
export const getStoredSyncMeta = (stored: StoredDuas): DuasSyncMeta => ({
  favoritesUpdatedAt: parseIso(stored.favoritesUpdatedAt),
  deleted: parseTombstones(stored.deleted),
})

/**
 * The built-in duas plus what the user saved: their favorites, and the duas they added.
 * A saved dua whose id is now a built-in one is ignored, so the built-in text wins. A dua saved before `updatedAt`
 * existed gets `now` once, and keeps it from then on (it is saved with the rest).
 */
export function mergeStoredDuas(stored: StoredDuas, builtIn: Dua[], now: string = nowIso()): Dua[] {
  const favorites = new Set(stored.favoriteIds)
  const builtInIds = new Set(builtIn.map((dua) => dua.id))
  const fresh = builtIn.map((dua) => ({ ...dua, isFavorite: favorites.has(dua.id) }))
  const added = stored.userDuas
    .filter((dua) => !builtInIds.has(dua.id) && dua.origin !== 'builtin')
    .map((dua) => ({
      ...withCollection(dua),
      updatedAt: parseIso(dua.updatedAt) ?? now,
      isFavorite: favorites.has(dua.id),
    }))
  return [...fresh, ...added]
}

/**
 * Duas saved before `categories` was renamed to `collection` still have the old key. Move it over so
 * `dua.collection` is always an array (a missing or broken value becomes []).
 */
function withCollection(dua: DuaContent): DuaContent {
  const { categories, ...rest } = dua as DuaContent & { categories?: unknown }
  const list = Array.isArray(rest.collection) ? rest.collection : categories
  return { ...rest, collection: Array.isArray(list) ? list.filter((id): id is string => typeof id === 'string') : [] }
}
