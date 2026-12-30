import type { TranslationKey } from '@/locales'

/** The most lists the Dua journal can hold. At this number "New list" is disabled and a received list cannot be accepted. */
export const MAX_JOURNAL_LISTS = 10
export const MAX_JOURNAL_LIST_NAME_LENGTH = 40
export const MAX_JOURNAL_DUA_LENGTH = 500

/** One bullet of a list: the user's own words. */
export interface JournalDua {
  id: string
  text: string
  /** When the user last wrote or changed it (ISO 8601, UTC). Set by the data layer. */
  updatedAt?: string
}

/**
 * A list of the Dua journal. The five pre-made lists have no `name` until the user renames them: they show the text of
 * `nameKey` in the app language. Any other list has its own `name`.
 */
export interface JournalList {
  id: string
  name?: string
  nameKey?: TranslationKey
  duas: JournalDua[]
  /** The id of the user who sent this list (a list accepted from Shared with you). */
  sharedBy?: string
  updatedAt: string
}

/** A list with the name to show (the pre-made name already in the app language). */
export type NamedJournalList = Omit<JournalList, 'name' | 'nameKey'> & { name: string }

/** The date of a starter list nobody has touched: the oldest there is, so any real copy of it wins a sync. */
export const STARTER_LIST_DATE = new Date(0).toISOString()

/** The lists a new journal starts with, in this order. They are empty. */
export const PREMADE_JOURNAL_LISTS: readonly { id: string; nameKey: TranslationKey }[] = [
  { id: 'general', nameKey: 'journal.list.general' },
  { id: 'arafah', nameKey: 'journal.list.arafah' },
  { id: 'ramadan', nameKey: 'journal.list.ramadan' },
  { id: 'gratitude', nameKey: 'journal.list.gratitude' },
  { id: 'tahajjud', nameKey: 'journal.list.tahajjud' },
]
