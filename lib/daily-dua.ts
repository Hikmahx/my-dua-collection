import {
  DAILY_DUA_COLLECTION_IDS,
  FEATURED_MAX_ARABIC_LETTERS,
  FEATURED_MIN_ARABIC_LETTERS,
  FRIDAY,
  FRIDAY_DUA_ID,
} from '@/constants/daily-dua-config'

/** What the dua of the day needs of a dua: its id and the collections it is in. */
export interface DailyDuaCandidate {
  id: string
  collection: readonly string[]
}

const DAILY_COLLECTIONS = new Set(DAILY_DUA_COLLECTION_IDS)

/** Whether a dua is in one of the collections the dua of the day may come from (`DAILY_DUA_COLLECTION_IDS`). */
export const isDailyDuaCandidate = (dua: DailyDuaCandidate): boolean => dua.collection.some((id) => DAILY_COLLECTIONS.has(id))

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

/**
 * The dua of a day: the salawat on Fridays, otherwise one per day in turn. Only duas in the collections of
 * `DAILY_DUA_COLLECTION_IDS` take part, so the rotation never reaches the others.
 *
 * With `isEligible`, a dua that does not qualify is skipped and the next one in the rotation is used, so the answer
 * only differs from the unfiltered one on the days the unfiltered dua does not qualify. Returns undefined when no dua
 * is eligible.
 */
export function duaOfTheDay<T extends DailyDuaCandidate>(
  date: Date,
  allDuas: readonly T[],
  isEligible: (dua: T) => boolean = () => true,
): T | undefined {
  const duas = allDuas.filter(isDailyDuaCandidate)
  if (date.getDay() === FRIDAY) {
    const friday = duas.find((dua) => dua.id === FRIDAY_DUA_ID)
    if (friday) return friday
  }
  const start = dayNumber(date) % Math.max(duas.length, 1)
  for (let step = 0; step < duas.length; step++) {
    const dua = duas[(start + step) % duas.length]
    if (isEligible(dua)) return dua
  }
  return undefined
}

/** The dua the featured banner shows on a day: the dua of the day, or the next one in the rotation that fits the banner. */
export const featuredDuaOfTheDay = <T extends DailyDuaCandidate & { arabicText: string }>(date: Date, duas: readonly T[]) =>
  duaOfTheDay(date, duas, fitsFeaturedBanner)
