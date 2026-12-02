/**
 * Search helpers shared by every search box in the app (Tasbih picker, collections, favorites,
 * Explore, ...). Matching is case-insensitive and ignores Arabic diacritics.
 */

/**
 * Lowercase, and Arabic without its marks, so "سبحان" finds "سُبْحَانَ".
 * (Strips the diacritics, Quranic signs and tatweel, and treats every alef the same.)
 * Apostrophes are ignored and hyphens count as spaces, so "ali imran" finds "Ali 'Imran"
 * and "al baqarah" finds "Al-Baqarah".
 */
export function normalizeForSearch(text: string): string {
  return text
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, '')
    .replace(/[\u0671\u0622\u0623\u0625]/g, '\u0627')
    .replace(/['\u2018\u2019\u02BB\u02BC\u02BF\u02BE`]/g, '')
    .replace(/-/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

/**
 * True when every word of the query is found in the fields. The words need not be in the same field, so
 * "yunus forgiveness" finds a dua whose title says one and whose tags say the other. An empty query matches everything.
 */
export function matchesSearch(query: string, fields: (string | undefined)[]): boolean {
  const words = normalizeForSearch(query).split(' ').filter(Boolean)
  if (words.length === 0) return true
  const texts = fields.filter((field): field is string => !!field).map(normalizeForSearch)
  return words.every((word) => texts.some((text) => text.includes(word)))
}
