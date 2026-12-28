/** Used when a dua has no `repeat` (e.g. a dua the user added): recite it once. */
export const DEFAULT_DUA_REPEAT = 1

/** Size of a row in the dua lists and in the reorder lists, and the space between rows. */
export const DUA_ROW_HEIGHT = 52
export const DUA_ROW_GAP = 6

/** After the counter reaches 0, the Dua screen waits this long, then moves on to the next dua. */
export const AUTO_ADVANCE_DELAY_MS = 300

/** The `list` passed to the Dua screen when it is opened from Favorites (otherwise a collection id). */
export const FAVORITES_LIST_ID = 'favorites'

/** A dua has 1 to 5 tags: the words people search by (e.g. "forgiveness", "istighfar"). Each is at most this long. */
export const MIN_DUA_TAGS = 1
export const MAX_DUA_TAGS = 5
export const MAX_DUA_TAG_LENGTH = 24
export const MAX_DUA_TAG_WORDS = 2

/** The `list` passed to the Dua screen when it is opened from the search screen (its `ids` are the results). */
export const SEARCH_LIST_ID = 'search'
