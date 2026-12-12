import { SHARE_APP_NAME } from '@/constants/share-config'
import type { JournalList, NamedJournalList } from '@/constants/journal'
import type { TFunction } from '@/locales'

export { isNameTaken as isJournalNameTaken, normalizeName as normalizeJournalText, suggestFreeName as suggestJournalListName } from '@/lib/names'

/** The name a list shows: its own, or the pre-made one in the app language. */
export const journalListName = (list: JournalList, t: TFunction): string => list.name ?? (list.nameKey ? t(list.nameKey) : '')

export const nameJournalList = (list: JournalList, t: TFunction): NamedJournalList => {
  const { nameKey: _nameKey, name: _name, ...rest } = list
  return { ...rest, name: journalListName(list, t) }
}

/** Every dua of the list as a bullet point, one per line: what "Copy list" puts on the clipboard. */
export const journalBullets = (duas: readonly { text: string }[]): string => duas.map((dua) => `• ${dua.text}`).join('\n')

/** The list as text for the share apps: its name, the bullets, then the app's name. */
export const journalShareText = (name: string, duas: readonly { text: string }[]): string =>
  `${name}\n\n${journalBullets(duas)}\n\n— ${SHARE_APP_NAME}`
