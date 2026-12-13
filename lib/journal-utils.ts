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

const MAX_SHOWN_COUNT = 99

/** The number of duas as a list row shows it: 0, 33, and "99+" for anything above 99. */
export const journalCountLabel = (count: number): string => (count > MAX_SHOWN_COUNT ? `${MAX_SHOWN_COUNT}+` : String(count))

/** Every dua of the list as a bullet point, one per line: what "Copy list" puts on the clipboard. */
export const journalBullets = (duas: readonly { text: string }[]): string => duas.map((dua) => `${BULLET} ${dua.text}`).join('\n')

/** Where the Enter key put a line break, when that is the only change from `previous` to `text`; otherwise -1. */
const enteredAt = (text: string, previous: string): number => {
  if (text.length !== previous.length + 1) return -1
  // with line breaks next to each other any of them could be the new one: at the end of the text it is the last one
  // (where typing happens), elsewhere the first
  if (text === `${previous}\n`) return previous.length
  for (let i = 0; i < text.length; i += 1) {
    if (text[i] === '\n' && text.slice(0, i) === previous.slice(0, i) && text.slice(i + 1) === previous.slice(i)) return i
  }
  return -1
}

/** Enter starts the next bullet. On an empty bullet it removes the bullet instead, leaving a plain line. */
const applyEnter = (text: string, at: number): string => {
  const before = text.slice(0, at)
  const after = text.slice(at + 1)
  const lineStart = before.lastIndexOf('\n') + 1
  const line = before.slice(lineStart).trim()
  // nothing but spaces left on the line after the cursor
  const lineEnds = after.split('\n')[0].trim() === ''

  if (line === BULLET && lineEnds) return before.slice(0, lineStart) + after.replace(/^[ \t]+/, '')
  if (line === '') return text
  return `${before}\n${BULLET} ${after}`
}

/**
 * The bullet points of the box, applied as the user types. Enter continues or ends the list (see `applyEnter`); "* " or
 * "- " at the start of a line, or a space at the start of a new line, becomes a bullet. A "*" or "-" in the middle of a
 * sentence is left alone.
 */
export const formatJournalBullets = (text: string, previous: string): string => {
  const at = enteredAt(text, previous)
  if (at >= 0) return applyEnter(text, at)
  return text.replace(/^[ \t]*[*-] /gm, `${BULLET} `).replace(/\n[ \t]+/g, `\n${BULLET} `)
}

/** The duas written in one text box: one per line, with or without a bullet. Empty lines and bullets are dropped. */
export const splitJournalDuas = (text: string): string[] =>
  text
    .split('\n')
    .map((line) => normalizeName(line.replace(new RegExp(`^\\s*${BULLET}`), '')))
    .filter(Boolean)

/** The list as text for the share apps: its name, the bullets, then the app's name. */
export const journalShareText = (name: string, duas: readonly { text: string }[]): string =>
  `${name}\n\n${journalBullets(duas)}\n\n— ${SHARE_APP_NAME}`
