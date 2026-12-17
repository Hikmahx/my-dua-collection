import {
  DAILY_DUA_COLLECTION_IDS,
  EID_DUA_ID,
  FEATURED_MAX_ARABIC_LETTERS,
  FEATURED_MIN_ARABIC_LETTERS,
  FRIDAY,
  FRIDAY_DUA_ID,
} from '@/constants/daily-dua-config'
import type { HijriAdjustment } from '@/lib/islamic-season'
import { isEidDay } from '@/lib/special-occasions'

/** What the dua of the day needs of a dua: its id, the collections it is in, and its source and reference. */
export interface DailyDuaCandidate {
  id: string
  collection: readonly string[]
  source?: string
  reference?: string
}

const DAILY_COLLECTIONS = new Set(DAILY_DUA_COLLECTION_IDS)

/**
 * Whether a dua may be the dua of the day: it has both a source and a reference (so what is shown can be traced), and it
 * is in one of the collections the dua of the day may come from (`DAILY_DUA_COLLECTION_IDS`).
 */
export const isDailyDuaCandidate = (dua: DailyDuaCandidate): boolean =>
  Boolean(dua.source?.trim() && dua.reference?.trim()) && dua.collection.some((id) => DAILY_COLLECTIONS.has(id))

/** Arabic letters only: no diacritics, tatweel, spaces, digits or punctuation. */
const ARABIC_LETTER = /[\u0621-\u063A\u0641-\u064A\u0671]/g

/** How many Arabic letters a text has. Counting letters (not characters) keeps diacritics from making a dua look longer. */
export const arabicLetterCount = (text: string): number => text.match(ARABIC_LETTER)?.length ?? 0

/** Whether a dua's Arabic is a good length for the featured banner. */
export const fitsFeaturedBanner = (dua: { arabicText: string }): boolean => {
  const letters = arabicLetterCount(dua.arabicText)
  return letters >= FEATURED_MIN_ARABIC_LETTERS && letters <= FEATURED_MAX_ARABIC_LETTERS
}

/** A whole number for each calendar day, so the daily dua changes every day and is the same however often this runs. */
const dayNumber = (date: Date) => Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000)

/** The ids of the duas that take a day over, most important first: the takbir on the days of Eid, the salawat on Fridays. */
const fixedDuaIds = (date: Date, adjustment: HijriAdjustment): string[] => [
  ...(isEidDay(date, adjustment) ? [EID_DUA_ID] : []),
  ...(date.getDay() === FRIDAY ? [FRIDAY_DUA_ID] : []),
]

export interface DuaOfTheDayOptions<T> {
  /** The Hijri date adjustment of Settings, which decides the days of Eid. */
  adjustment?: HijriAdjustment
  /** A dua that does not qualify is skipped. Does not apply to the fixed duas of Eid and Friday. */
  isEligible?: (dua: T) => boolean
}

/**
 * The dua of a day: the takbir on the days of Eid, the salawat on Fridays (Eid wins), otherwise one per day in turn.
 * The fixed duas are looked up in all the duas, whatever their collections, source or reference. The rotation only has
 * the duas that pass `isDailyDuaCandidate`.
 *
 * With `isEligible`, a dua that does not qualify is skipped and the next one in the rotation is used, so the answer
 * only differs from the unfiltered one on the days the unfiltered dua does not qualify. Returns undefined when no dua
 * is eligible.
 */
export function duaOfTheDay<T extends DailyDuaCandidate>(
  date: Date,
  allDuas: readonly T[],
  { adjustment = 0, isEligible = () => true }: DuaOfTheDayOptions<T> = {},
): T | undefined {
  const fixed = fixedDuaIds(date, adjustment)
    .map((id) => allDuas.find((dua) => dua.id === id))
    .find(Boolean)
  if (fixed) return fixed

  const duas = allDuas.filter(isDailyDuaCandidate)
  const start = dayNumber(date) % Math.max(duas.length, 1)
  for (let step = 0; step < duas.length; step++) {
    const dua = duas[(start + step) % duas.length]
    if (isEligible(dua)) return dua
  }
  return undefined
}

/** The dua the featured banner shows on a day: the dua of the day, or the next one in the rotation that fits the banner. */
export const featuredDuaOfTheDay = <T extends DailyDuaCandidate & { arabicText: string }>(
  date: Date,
  duas: readonly T[],
  adjustment: HijriAdjustment = 0,
) => duaOfTheDay(date, duas, { adjustment, isEligible: fitsFeaturedBanner })
