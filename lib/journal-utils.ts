import { SHARE_APP_NAME } from '@/constants/share-config'
import type { JournalList, NamedJournalList } from '@/constants/journal'
import { normalizeName } from '@/lib/names'
import type { TFunction } from '@/locales'

export { isNameTaken as isJournalNameTaken, normalizeName as normalizeJournalText, suggestFreeName as suggestJournalListName } from '@/lib/names'

/** The name a list shows: its own, or the pre-made one in the app language. */
export const journalListName = (list: JournalList, t: TFunction): string => list.name ?? (list.nameKey ? t(list.nameKey) : '')

export const nameJournalList = (list: JournalList, t: TFunction): NamedJournalList => {
  const { nameKey: _nameKey, name: _name, ...rest } = list
  return { ...rest, name: journalListName(list, t) }
}

const BULLET = '•'

/** Every dua of the list as a bullet point, one per line: what "Copy list" puts on the clipboard. */
export const journalBullets = (duas: readonly { text: string }[]): string => duas.map((dua) => `${BULLET} ${dua.text}`).join('\n')

/**
 * Turns what was just typed into a bullet point: "* " or "- " at the start of a line, or a space at the start of a new
 * line. A "*" or "-" in the middle of a sentence is left alone.
 */
export const formatJournalBullets = (text: string): string =>
  text.replace(/^[ \t]*[*-] /gm, `${BULLET} `).replace(/\n[ \t]+/g, `\n${BULLET} `)

/**
 * The duas written in one text box: each bullet starts a new one, and a line without a bullet continues the dua above
 * it. Empty bullets are dropped.
 */
export const splitJournalDuas = (text: string): string[] =>
  text.split(new RegExp(`^\\s*${BULLET}`, 'm')).map(normalizeName).filter(Boolean)

/** The list as text for the share apps: its name, the bullets, then the app's name. */
export const journalShareText = (name: string, duas: readonly { text: string }[]): string =>
  `${name}\n\n${journalBullets(duas)}\n\n— ${SHARE_APP_NAME}`
