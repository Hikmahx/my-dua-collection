import type { AvatarConfig } from '@/constants/avatar-config'
import type { CollectionDef } from '@/constants/collections'
import type { ExploreTopic } from '@/constants/explore-topics'
import type { IslamicOccasion } from '@/lib/islamic-season'

/*
 * The shape of every resource in data/. Each one is a table (or collection) on the backend, so when
 * the API exists a screen asks it for the same objects instead of importing the JSON.
 * Dates are ISO 8601 strings in UTC. Ids are UUIDs, except duas and collections, which keep their
 * readable ids ('1', 'dhikr-subhanallah', 'Morning').
 *
 * The Dua type is in redux/reducers/duasSlice.ts and the collection type is in constants/collections.ts.
 */

/** The accounts a person can sign in with. Apple is offered on iOS only (see constants/auth-config.ts). */
export const AUTH_PROVIDER_IDS = ['google', 'facebook', 'apple'] as const
export type AuthProvider = (typeof AUTH_PROVIDER_IDS)[number]

/** Someone who signed in with Google, Facebook or Apple. user.json */
export interface User {
  id: string
  /** What other people type to find this user, e.g. 'BG7K3M9A' (shown as 'BG-7K3M9A'). See lib/user-code.ts. */
  userCode: string
  /** Missing when the provider did not give one (Facebook can leave it out; Apple can give a private relay address). */
  email?: string
  firstName: string
  /** Missing when the provider gave a single name. */
  lastName?: string
  /** The customizable avatar (see constants/avatar-config.ts). */
  avatar: AvatarConfig
  authProvider: AuthProvider
  createdAt: string
  updatedAt: string
}

/** A dua the user marked as a favorite (user_favorites). Unique on userId + duaId. user_favorites.json */
export interface UserFavorite {
  userId: string
  duaId: string
  /** Where the dua is in the user's favorites (0 is first). The order the user arranged them in. */
  position: number
  createdAt: string
}

/** The groups a kindred can be put in, so a dua can be sent to a whole group at once. */
export const KINDRED_GROUPS = ['family', 'friends', 'mosque', 'classmates'] as const
export type KindredGroup = (typeof KINDRED_GROUPS)[number]

/**
 * Someone `userId` has added as kindred (user_kindred): the people they share duas with most.
 * "Kindred" is both the one and the many ("a kindred", "my kindred"). It goes one way: Ali adding
 * Sara does not make Ali kindred of Sara. Unique on userId + kindredId. The kindred's avatar, email
 * and name are read from their User. kindred.json
 */
export interface UserKindred {
  userId: string
  kindredId: string
  /** A kindred can be in several groups, e.g. ['family', 'mosque']. Empty when no group was picked. */
  groups: KindredGroup[]
  createdAt: string
}

export type ShareTarget = 'dua' | 'collection' | 'journal'
/** `pending` until the recipient answers. */
export type ShareStatus = 'pending' | 'accepted' | 'declined'

/**
 * A dua or collection `senderId` sent to `recipientId`. Nothing reaches the recipient's library
 * until they accept: then the app copies it into their library as if they had created it (new
 * id, `origin: 'shared'`, `sharedBy: senderId`) after checking for duplicates. The recipient does
 * not have to be kindred. Sending to a group makes one Share per person. shares.json
 */
export interface Share {
  id: string
  type: ShareTarget
  /** The dua id or collection id that was sent, depending on `type`. */
  targetId: string
  senderId: string
  recipientId: string
  status: ShareStatus
  createdAt: string
  /** When the recipient accepted or declined. Missing while `status` is `pending`. */
  respondedAt?: string
  /** The copy of what was sent. Only shares received from the API have it. */
  snapshot?: ShareSnapshot
  /** A journal list whose accept was sent but which may not be saved yet. Refreshing keeps it. */
  accepting?: boolean
}

/** What the API froze when the share was sent. A collection's built-in duas are only named by id. */
export type ShareSnapshot =
  | { type: 'dua'; dua: SnapshotDua }
  | { type: 'collection'; collection: { name: string; iconKey: string }; duas: ({ builtinId: string } | { dua: SnapshotDua })[] }
  | { type: 'journal'; journal: { name: string; duas: { text: string }[] } }

export type SnapshotDua = Record<string, unknown> & { title: string; arabicText: string }

/**
 * A short article in an Explore topic (explore_articles.json), or one of the 99 Names of Allah
 * (names_of_allah.json). The list shows `title` and a one-line preview; opening it shows `body`.
 */
export interface ExploreArticle {
  id: string
  /**
   * The Explore topic it belongs to: an `id` in constants/explore-topics.ts, or the id of a special occasion
   * (data/special.json) or of a pool shared by several occasions (`eid`) when the article is written for them.
   */
  topic: string
  /**
   * Other topics that list this article too, so one article can be in a regular topic and in the occasions it is
   * about (the voluntary fasts are in Ramadan & fasting, 6 Days of Shawwal and Ashura). Same ids as `topic`. Optional.
   */
  alsoIn?: string[]
  title: string
  /** The Arabic name. Only the Names of Allah have it; it is shown on the right of the list row. */
  arabic?: string
  /** A short meaning, e.g. 'The Provider'. Shown as the preview in the Names list. Other articles preview their first lines instead. */
  meaning?: string
  /** The article, as simple HTML: <p>, <b>, <i>, <ul>/<li> and headings (see lib/rich-text.ts). */
  body: string
  /** Names of Allah only: the sample dua calling on the name. Some names have none. */
  dua?: string
}

/** The label under a special occasion's Explore block: a whole season (Ramadan) or a single occasion (Ashura). */
export type SpecialBadge = 'season' | 'occasion'

/**
 * A special occasion (special.json): for the days it is on, Explore shows its block in the middle of the grid and Home
 * pins its collection first. Outside those days neither shows. Both are defined here so the backend can send the same
 * objects later. The dates are Hijri and follow the Hijri date adjustment in Settings.
 */
export interface SpecialOccasion {
  id: string
  /** The days it is on: `fromDay` to `toDay` (inclusive) of Hijri month `month` (1 = Muharram ... 12 = Dhul Hijjah). */
  window: { month: number; fromDay: number; toDay: number }
  /** It starts showing this many days before `window.fromDay` (0 = only on its own days). */
  leadDays: number
  badge: SpecialBadge
  /**
   * Only for the occasions that get a countdown pop-up when the app opens (Ramadan, Dhul Hijjah). `occasion` is the
   * reminder target (lib/reminders/targets.ts) whose countdown days decide on which days the pop-up shows; `message` is its
   * first line.
   */
  countdown?: { occasion: IslamicOccasion; message: string }
  /**
   * Only for the occasions that get a celebration pop-up on the day itself ("Ramadan Mubarak", "Eid Mubarak"). `occasion` is
   * the day it shows on (see `occasionOf` in lib/islamic-season.ts). The pop-up says what the notification of that day says.
   */
  celebration?: { occasion: IslamicOccasion }
  /** The id of the regular Explore topic this block takes the place of. Without it the last topic makes room instead. */
  replacesTopicId?: string
  /** The Explore block (the same fields as a topic in constants/explore-topics.ts). */
  explore: ExploreTopic
  /**
   * The Home collection. Special collections list their duas themselves (`duaIds`), like the ones the user makes. Missing:
   * the occasion only has its Explore block (Ashura is a fast, with no dua of its own).
   */
  collection?: SpecialCollection
}

/** The collection of a special occasion. */
export type SpecialCollection = CollectionDef & { duaIds: string[] }

/** What data.json holds: the entry point of the data. */
export interface DataManifest {
  version: number
  /** The signed-in user, until real login exists. */
  currentUserId: string
  /** Resource name -> the file in data/ that holds it. */
  resources: Record<
    'duas' | 'collections' | 'users' | 'userFavorites' | 'kindred' | 'shares' | 'exploreArticles' | 'namesOfAllah' | 'special',
    string
  >
}
