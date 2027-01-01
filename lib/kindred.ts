import type { KindredGroup, ShareTarget, User, UserKindred } from '@/data/types'
import { KINDRED_GROUPS } from '@/data/types'
import { fullName } from '@/lib/profile-utils'
import { matchesSearch } from '@/lib/search'

/** What the app knows about another person. */
export type PersonCard = Pick<User, 'id' | 'firstName' | 'lastName' | 'avatar'>

/** One person in the share sheet's grid: who they are, and the groups the sender put them in. */
export interface KindredEntry {
  user: PersonCard
  groups: KindredGroup[]
  createdAt: string
}

/** The sender's kindred as people, A to Z by name. A row whose user is not known is skipped. */
export function getKindredEntries(rows: UserKindred[], users: PersonCard[], userId: string): KindredEntry[] {
  const byId = new Map(users.map((user) => [user.id, user]))
  return rows
    .filter((row) => row.userId === userId && row.kindredId !== userId)
    .flatMap((row) => {
      const user = byId.get(row.kindredId)
      return user ? [{ user, groups: row.groups, createdAt: row.createdAt }] : []
    })
    .sort((a, b) => userName(a.user).localeCompare(userName(b.user)))
}

export const userName = (user: Pick<User, 'firstName' | 'lastName'>) => fullName(user.firstName, user.lastName)

/** What the app shows for a person found by code: first name and the last initial, e.g. 'Maryam A.' */
export function shortName(user: Pick<User, 'firstName' | 'lastName'>): string {
  const initial = user.lastName?.trim().charAt(0).toUpperCase()
  return initial ? `${user.firstName} ${initial}.` : user.firstName
}

export const isKindred = (rows: UserKindred[], userId: string, otherId: string) =>
  rows.some((row) => row.userId === userId && row.kindredId === otherId)

/** The entries whose name contains the text. Empty text keeps everyone. */
export const searchKindred = (entries: KindredEntry[], query: string) =>
  entries.filter((entry) => matchesSearch(query, [userName(entry.user)]))

/** How many of the entries are in each group (a person in two groups counts in both). */
export function countByGroup(entries: KindredEntry[]): Record<KindredGroup, number> {
  const counts = Object.fromEntries(KINDRED_GROUPS.map((group) => [group, 0])) as Record<KindredGroup, number>
  for (const entry of entries) for (const group of entry.groups) counts[group] += 1
  return counts
}

export const idsInGroup = (entries: KindredEntry[], group: KindredGroup) =>
  entries.filter((entry) => entry.groups.includes(group)).map((entry) => entry.user.id)

/**
 * What is picked in the share sheet: whole groups, single people, and people taken out of a picked
 * group again. A group is picked or not by itself, so picking Friends never marks Classmates, even
 * when someone is in both.
 */
export interface Picks {
  groups: ReadonlySet<KindredGroup>
  /** People picked one by one. */
  people: ReadonlySet<string>
  /** People who were let go while their group stays picked. */
  excluded: ReadonlySet<string>
}

export const NO_PICKS: Picks = { groups: new Set(), people: new Set(), excluded: new Set() }

/** Everyone who gets the share: the members of the picked groups plus the people picked one by one, minus those let go. */
export function resolveRecipients(entries: KindredEntry[], picks: Picks): string[] {
  const ids = new Set(picks.people)
  for (const group of picks.groups) for (const id of idsInGroup(entries, group)) ids.add(id)
  for (const id of picks.excluded) ids.delete(id)
  return [...ids]
}

/** What the Send button counts: the picked groups, and the people picked on their own (not already in a picked group). */
export function countPicks(entries: KindredEntry[], picks: Picks): { groups: number; people: number } {
  const covered = new Set([...picks.groups].flatMap((group) => idsInGroup(entries, group)))
  return { groups: picks.groups.size, people: [...picks.people].filter((id) => !covered.has(id)).length }
}

/** Picks or lets go of a group. Letting go also clears the exclusions that only made sense with that group. */
export function toggleGroupPick(entries: KindredEntry[], picks: Picks, group: KindredGroup): Picks {
  const groups = new Set(picks.groups)
  if (groups.has(group)) groups.delete(group)
  else groups.add(group)
  const excluded = new Set(picks.excluded)
  for (const id of idsInGroup(entries, group)) excluded.delete(id)
  return { ...picks, groups, excluded }
}

/** Taps one person: picks them, or lets them go (also when they were only in because of a picked group). */
export function togglePersonPick(entries: KindredEntry[], picks: Picks, id: string): Picks {
  const selected = resolveRecipients(entries, picks).includes(id)
  const people = new Set(picks.people)
  const excluded = new Set(picks.excluded)
  if (selected) {
    people.delete(id)
    if ([...picks.groups].some((group) => idsInGroup(entries, group).includes(id))) excluded.add(id)
  } else {
    excluded.delete(id)
    people.add(id)
  }
  return { ...picks, people, excluded }
}

/** What a code lookup tells about a person. `lastName` holds only the last initial. */
export type FoundUser = PersonCard

/** What happened to a typed user code. 'invalid', 'self' and 'signedOut' are decided without a request. */
export type CodeLookup =
  | { status: 'found'; user: FoundUser }
  | { status: 'invalid' }
  | { status: 'self' }
  | { status: 'notFound' }
  | { status: 'rateLimited' }
  | { status: 'signedOut' }
  | { status: 'failed' }

export type CodeProblem = Exclude<CodeLookup['status'], 'found'>

/** What is being sent. A journal list travels with its lines, because only the app knows a pre-made list's name. */
export interface ShareRequest {
  type: ShareTarget
  id: string
  journal?: { name: string; duas: { text: string }[] }
}

/** Why nothing was sent. 'builtIn': the API only holds what the user added, so it cannot copy built-in items. */
export type SendProblem = 'builtIn' | 'rateLimited' | 'failed'

export type SendResult =
  | { status: 'sent'; sent: string[]; alreadyPending: string[]; notSent: string[] }
  | { status: SendProblem }
