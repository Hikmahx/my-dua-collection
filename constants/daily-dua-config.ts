/**
 * Settings for "the dua of the day": the one dua shared by the daily reminder (lib/reminders/build-reminders.ts) and
 * the featured banner on Home (app/(tabs)/index.tsx). The picking itself is in lib/daily-dua.ts.
 */

/**
 * The collections the dua of the day may come from (collection ids, not display names; ids are in data/collection.json).
 * A dua is eligible when it is in at least one of them. It is an allowlist on purpose: a collection added later (death,
 * travel, daily life...) is never picked until it is listed here.
 */
export const DAILY_DUA_COLLECTION_IDS: readonly string[] = [
  'Quranic',
  'Dhikr',
  'Morning',
  'Evening',
  'Night', // shown as "Tahajjud"
  'Prayer', // shown as "After Prayer"
]

/** On each of the days of Eid (Eid el-Fitr and Eid el-Adha, 3 days each) the dua of the day is always this one (the takbir). It wins over Friday. If it is not in the library, Friday's dua or the usual rotation is used. */
export const EID_DUA_ID = 'eid-takbir'
/** On Fridays the dua of the day is always this one (the short salawat). If it is not in the library, the usual rotation is used. */
export const FRIDAY_DUA_ID = 'dhikr-salawat'
/** `Date.getDay()` of Friday. */
export const FRIDAY = 5

/**
 * The banner only shows a dua whose Arabic has between these many letters (diacritics, spaces and punctuation are not
 * counted), so it is never too short or too long for the card. The maximum is 50 letters, so the banner never has to
 * hold more than a short line of Arabic (the Friday dua is 14). Raise it only after checking the banner on a small phone.
 */
export const FEATURED_MIN_ARABIC_LETTERS = 10
export const FEATURED_MAX_ARABIC_LETTERS = 35
