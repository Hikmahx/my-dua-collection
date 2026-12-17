/**
 * Settings for "the dua of the day": the one dua shared by the daily reminder (lib/reminders/build-reminders.ts) and
 * the featured banner on Home (app/(tabs)/index.tsx). The picking itself is in lib/daily-dua.ts.
 */

/** On Fridays the dua of the day is always this one (the full salawat). If it is not in the library, the usual rotation is used. */
export const FRIDAY_DUA_ID = 'dhikr-salawat-ibrahimiyyah'
/** `Date.getDay()` of Friday. */
export const FRIDAY = 5

/**
 * The banner only shows a dua whose Arabic has between these many letters (diacritics, spaces and punctuation are not
 * counted), so it is never too short or too long for the card. The maximum is the length of the Friday dua above
 * (65 letters), the longest text the banner has to hold. Raise it only after checking the banner on a small phone.
 */
export const FEATURED_MIN_ARABIC_LETTERS = 10
export const FEATURED_MAX_ARABIC_LETTERS = 65
