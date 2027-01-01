# Data folder

Everything the app reads as data lives here. Each file is one resource and will become one table on the backend. All values in the files are generated, so none of it is real: emails use `example.com`, and ids are UUIDs.

- `data.json` is the entry point. `index.ts` loads the files and exports them as `data`. `types.ts` has the types (the `Dua` type is in `redux/reducers/duasSlice.ts` and the collection type is in `constants/collections.ts`).
- **Required** means the field is always there. **Optional** means it can be missing, and a missing optional field is left out of the object, not set to `""`. The one exception is an API reply, where `null` can stand in for a missing value, and the app treats `null` and missing the same way.
- Field names are camelCase. Dates are ISO 8601 strings in UTC (`2026-10-25T07:33:00Z`).
- `dua.json`, `collection.json`, `special.json`, `explore_articles.json` and `names_of_allah.json` are read by the app, and so are `user.json`, `kindred.json` and `shares.json`: the share sheet loads them into the `kindred` slice (saved on the device as `kindred`) and looks people up in `user.json`. `user_favorites.json` is still ready-made data for login and favorites.

## data.json

The entry point.

| Field | Type | Required | Notes |
|---|---|---|---|
| `version` | number | Required | Format version of the data. Raise it when a file changes in a way that breaks older code. |
| `currentUserId` | string | Required | The sample user's id. The app does not sign this user in at launch (it starts as a guest). Must be an `id` in `user.json`. |
| `resources` | object | Required | Resource name to file name: `duas`, `collections`, `users`, `userFavorites`, `kindred`, `shares`, `exploreArticles`, `namesOfAllah`, `special`. |

JSON files cannot import each other, so a new resource is added in `data.json` and in `index.ts`.

## dua.json

The built-in duas. An array of `Dua` objects without `isFavorite`.

| Field | Type | Required | Notes |
|---|---|---|---|
| `id` | string | Required | Unique. Built-in duas have readable ids (`"1"`, `"dhikr-subhanallah"`). A shared copy gets a new id. |
| `title` | string | Required | |
| `arabicText` | string | Required | |
| `transliteration` | string | Optional | An empty string counts as missing, and the Dua screen hides the block. 14 built-in duas (the Arabic-only dhikr) have `""`. |
| `translations` | object | Required | Language code to text, with at least one language. Every built-in dua has `en`. |
| `collection` | string[] | Required | Ids of the pre-made collections the dua belongs to (one or more for built-in duas, except the two Eid duas, which are only in the special collections of `special.json`). Each should match a collection `id`. A dua the user adds has `[]`: the user's collections list it in their own `duaIds` instead. |
| `source` | `"quran"` or `"hadith"` | Optional | Use it together with `reference`. |
| `reference` | string | Optional | Quran: `"21:87"` or `"11:39-42"`. Hadith: `"Muslim 596"`. Use it together with `source`. |
| `info` | string (HTML) | Optional | Written in the rich editor. Shown as formatted text in the **Insight** box under the translation on the Dua screen. A dua with no `info` (or one with no text in it) has no Insight box. |
| `tags` | string[] | Required for built-in duas | 1 to 5 lowercase words people search by (at most 2 words and 24 characters each, `-` and `_` counting as spaces, no duplicates), e.g. `["forgiveness", "istighfar"]`. Every built-in dua has them. A dua the user adds needs at least one to be saved. Optional in the type only for duas saved before tags existed. Search matches them. |
| `repeat` | number | Optional | How many times the dua is recited, a whole number of 1 or more. Missing means 1. |
| `audioUrl` | string | Optional | Reserved for audio recitations. Nothing reads it yet: the Dua screen's audio button was replaced by the **Save to collection** button. No built-in dua has one. |
| `origin` | `"builtin"`, `"manual"`, `"ai"`, `"image"` or `"shared"` | Required | Where the dua came from. Anything but `builtin` can be edited and deleted. |
| `sharedBy` | string | Optional | The id of the user who shared it. Present only on a shared copy (`origin: "shared"`). Missing when the user made the dua themselves. |
| `iconPath` | string | Optional | Path to the icon SVG. Every built-in dua has one. |
| `updatedAt` | date string | Optional | When the user last changed the dua. Set by the app on every add and edit of a dua the user added or received; missing on built-in duas (never synced). See [Sync](#sync). |

`isFavorite` is not stored in the file. Who favorited what is in `user_favorites.json`.

Note: dua `"4"` has `origin: "manual"` although it ships with the app. The app treats a dua as built-in when its id is in `dua.json`, so this causes no harm, but the value is probably a leftover.

## collection.json

The collections on the home grid. An array of `CollectionDef` objects.

| Field | Type | Required | Notes |
|---|---|---|---|
| `id` | string | Required | Unique. The same text that duas list in `collection`. Pre-made collections have readable ids (`"Morning"`). A collection made or received later gets a new id. |
| `name` | string | Required | Shown on the card. For a collection received through a share, this is what the duplicate check compares. |
| `iconKey` | string | Required | One of `COLLECTION_ICON_KEYS` in `components/icons/collection-icons` (custom icons and the placeholders in `placeholder-icons.ts`). A collection the user makes gets the icon chosen in the New collection dialog. |
| `isUserCreated` | boolean | Optional | `true` for a collection the user made or received through a share. Missing means pre-made. |
| `duaIds` | string[] | Optional | Only on a collection the user made (never empty: a collection is created together with its first dua, and is deleted when its last dua is deleted from the library): the ids of its duas in the order shown. Pre-made collections have none: their duas are the ones that name them in `collection`. Ids of duas that no longer exist are skipped. |
| `sharedBy` | string | Optional | The id of the user who shared it. Missing when the user made it themselves. |
| `updatedAt` | date string | Optional | When the user last changed the collection (made, renamed, icon changed, duas added, removed or reordered). Set by the app; missing on pre-made collections (never synced). See [Sync](#sync). |

## user.json

People who signed in with Google, Facebook or Apple. An array of `User` objects.

| Field | Type | Required | Notes |
|---|---|---|---|
| `id` | string (UUID) | Required | Unique. This is what kindred, favorites and shares point to. |
| `userCode` | string | Required | Unique, 8 characters without the hyphen (`"BG7K3M9A"`). See [User code](#user-code). |
| `email` | string | Optional | Missing when the provider did not give one (Facebook can leave it out; Apple can give a private relay address). Searchable in the share sheet. |
| `firstName` | string | Required | |
| `lastName` | string | Optional | Missing when the provider gave a single name. |
| `avatar` | object | Required | The same `AvatarConfig` as the Settings avatar. |
| `avatar.undercap` | boolean | Optional | Female only: shows an undercap in the `cap` color. |
| `avatar.niqab` | boolean | Optional | Female only: covers the face except an eye slit, in the `hijab` color. Hides the undercap. |
| `avatar.beard` | string | Optional | Male only: `none`, `stubble`, `fade`, `goatee`, `full` or `long`, in the `hair` color. |
| `avatar.moustache` | boolean | Optional | Male only, in the `hair` color. |
| `avatar.gender` | `"male"` or `"female"` | Required | |
| `avatar.skin`, `avatar.hair`, `avatar.shirt`, `avatar.cap`, `avatar.hijab` | string (`#RRGGBB`) | Required | `cap` shows on the male avatar and `hijab` on the female one, but both are always stored. |
| `authProvider` | `"google"`, `"facebook"` or `"apple"` | Required | Apple is only offered on iOS. |
| `createdAt` | date string | Required | |
| `updatedAt` | date string | Required | Not earlier than `createdAt`. |

## user_favorites.json

One row per favorite dua. An array of `UserFavorite` objects. A row is unique on `userId` + `duaId`.

| Field | Type | Required | Notes |
|---|---|---|---|
| `userId` | string | Required | An `id` in `user.json`. |
| `duaId` | string | Required | An `id` in `dua.json`. |
| `position` | number | Required | Where the dua is in this user's favorites: a whole number from 0, with no gaps or repeats for the same user. It is the order the user arranged them in (Reorder on the Favorites screen), and the Dua screen goes through the favorites in this order. A newly favorited dua goes last. |
| `createdAt` | date string | Required | When the dua was favorited. It does not decide the order. |

## kindred.json

People a user has saved as **kindred** (`user_kindred`): the people they share duas with. "Kindred" is both the one and the many ("a kindred", "my kindred"). An array of `UserKindred` objects. A row is unique on `userId` + `kindredId`.

Saving goes one way. If Ali saves Sara, Sara is not Ali's kindred until she saves him. The kindred's name and avatar are not stored in the row: they come from the API (`GET /kindred`) and are kept beside the rows, or from `user.json` for the dummy data.

| Field | Type | Required | Notes |
|---|---|---|---|
| `userId` | string | Required | The user who saved the kindred. |
| `kindredId` | string | Required | The kindred's user `id`. Never the same as `userId`. |
| `groups` | string[] | Required | Any of `"family"`, `"friends"`, `"mosque"`, `"classmates"` (`KINDRED_GROUPS`), no repeats. Can be an empty array when no group was picked. Picking a group in the share sheet picks everyone in it. |
| `createdAt` | date string | Required | |

## shares.json

A dua or collection one user sent to another. An array of `Share` objects.

A share is a request. Nothing reaches the recipient's library until they accept. On accept, the app copies the item into their library as if they had made it, after the duplicate checks below.

| Field | Type | Required | Notes |
|---|---|---|---|
| `id` | string (UUID) | Required | Unique. |
| `type` | `"dua"`, `"collection"` or `"journal"` | Required | |
| `targetId` | string | Required | The dua `id`, collection `id` or Dua journal list `id` that was sent, depending on `type`. |
| `senderId` | string | Required | A user `id`. |
| `recipientId` | string | Required | A user `id`, never the same as `senderId`. The recipient does not have to be kindred. |
| `status` | `"pending"`, `"accepted"` or `"declined"` | Required | |
| `createdAt` | date string | Required | |
| `respondedAt` | date string | Optional | Set when the recipient accepts or declines, and missing while `status` is `pending`. |

In the mock data, `targetId` points to built-in duas and collections, because those are the only ones in the files. A real share usually points to something the sender created. When a share is accepted, the copy is made by the backend and is not in these files.

## Rules

### User code

- **Format:** two initials, then 6 random characters, shown as `BG-7K3M9A` and stored as `BG7K3M9A`. The random part uses the letters A-Z except I, L and O, and the digits 2-9 (31 characters), so there are about 887 million codes per pair of initials.
- **Fallback:** `UU` replaces the initials when the last name is missing or a name does not start with a Latin letter (`UU-3E4R7T`). Accents are ignored (`É` counts as `E`).
- **Generated** once by the backend, at first sign-in. It checks that the code is free and tries again if it is not. A name change never changes the code.
- **Typing:** case, spaces and hyphens or dashes are ignored, so `bg 7k3m9a` finds `BG7K3M9A`. A text that cannot be a code is rejected without a request.
- **Confirmation:** a found user shows the avatar and first name plus last initial. When nobody has the code, the app says: "No user with that code. Check it and try again."
- **Abuse:** about 10 lookups a minute per user, and a user's own code is ignored.
- **Reset:** a user can get a new code. The old code stops working at once. Kindred and shares use `id`, so they are not affected.
- **Save as kindred?** After a code lookup is confirmed, the app asks whether to save the person as kindred (with optional groups). Yes adds a `kindred.json` row, No leaves it a one-off share. A person who is already kindred is not asked.
- The rules are in code in `lib/user-code.ts` (`generateUserCode`, `generateUniqueUserCode`, `normalizeUserCode`, `parseUserCodeInput`, `formatUserCode`); the lookup is `fetchUserByCode` in `lib/kindred-api.ts`, and the API limits how often it can be asked.

### Sharing

- Only what the user made can be sent to kindred: a dua that is not built in (`origin` is not `builtin`) and a collection with `isUserCreated`. Built-in duas and pre-made collections are in every copy of the app, so they can only be shared outside it (picture, text, apps).
- The sender picks kindred in the share sheet's grid, a group, or someone by code. One `Share` is created per person, with `status: "pending"` (someone who already has the same item waiting from the sender is skipped). Sending needs a signed-in user and goes to `POST /shares` (`postShares` in `lib/kindred-api.ts`). The library is synced first for a dua or collection, and built-in ones cannot be sent yet.
- The recipient accepts or declines. A declined share changes nothing in their library.
- **Notifications:** the recipient gets a notification in the notification centre for every share sent to them, and the sender gets one when the recipient accepts (not when they decline). They are worked out from `shares.json` rows (`lib/share-notifications.ts`), nothing is stored for them besides which were opened.
- On accept, the item is copied into the recipient's library as if they had created it:
  - A shared dua gets a new `id`, `origin: "shared"` and `sharedBy` set to the sender. It goes into a collection the recipient chooses.
  - A shared collection gets a new `id`, `isUserCreated: true` and `sharedBy`, and its duas are copied with it.
  - A shared Dua journal list gets a new `id`, new ids for its lines and `sharedBy`. A journal holds at most 10 lists: with 10 already, the recipient cannot accept it until they delete one (the share stays pending). A name they already have becomes "Name (2)".
  - If the item was itself shared to the sender, `sharedBy` is the person who sent it on (the direct sender).
  - A copy is its own item: later edits by either person do not reach the other.
- **Duplicate checks, on accept** (in code in `lib/share-rules.ts`; the Shared with you screen uses them):
  - A **collection** is a duplicate if the recipient already has one with the same name. The comparison ignores case and extra spaces.
  - A **dua** is a duplicate if the recipient's chosen collection already holds a dua with the same `source` and the same `reference`.

Example of a copy (not in `dua.json`):

```json
{
  "id": "7d1f3c52-6b0e-4f0a-9a62-2f1f6d2b8c11",
  "title": "Quranic Dua",
  "arabicText": "لَّا إِلَٰهَ إِلَّا أَنتَ سُبْحَٰنَكَ إِنِّي كُنتُ مِنَ ٱلظَّٰلِمِينَ",
  "transliteration": "La ilaha illa anta subhanaka inni kuntu minaz-zalimin",
  "translations": { "en": "There is no deity but You. Indeed, I have been of the wrongdoers." },
  "collection": ["Quranic"],
  "tags": ["forgiveness", "istighfar", "repentance", "distress", "yunus"],
  "source": "quran",
  "reference": "21:87",
  "origin": "shared",
  "sharedBy": "95fc0d98-89c1-4d1e-aa18-b4a3a82715c9"
}
```

### What the app does on a duplicate (decided in the UI)

- **Collection:** the user is asked for another name (a free one like `Morning (2)` is suggested) and both collections are kept. Cancelling adds nothing and the share stays `pending`. Pre-made collections count as existing names.
- **Dua:** the user can choose another collection or add it anyway.
- Declining never changes the library. Accepting sets `status: "accepted"` and `respondedAt` only once the copy is in the library.
- A collection copy lists built-in duas by id and copies the others (new id, `origin: "shared"`, `sharedBy` the direct sender); see `buildReceivedCollection` in `lib/shares.ts`.

### Still to decide

- Whether a duplicate collection should offer to merge into the existing one. Today it only offers to keep both under a new name.
- Duas without `source` and `reference` cannot be matched by the dua check. A fallback would be to compare the Arabic text.
- A pre-made collection lists its duas through the duas' `collection`, but a collection the user made lists its own `duaIds`, so it can hold built-in duas too. When a shared collection is copied, its `duaIds` must point at duas the recipient has: a built-in dua is the same on every device, but an added dua has to be copied with the collection.

## Sync

What the app keeps for cloud sync. The helpers are in `lib/sync-meta.ts`. Changes are sent to `POST /library/batch` (`lib/sync-push.ts`), then downloaded from `GET /library` (`lib/sync-pull.ts`).

- **`updatedAt`** is on every dua and collection the user owns. The data layer (the reducers) sets it to the time now on every change, so a screen never has to. Loading what was saved does not change it. A dua or collection saved before this existed gets the time of the first launch after the update, once. There is no version number: the time is all the rule needs.
- **Deleted items** are not kept in the lists. Each slice keeps a separate list of tombstones, `{ id, deletedAt }`, so no screen has to filter anything out. Duas: `deleted` in the `duas` save. Collections: the `collection-deleted` key. A collection left with no dua is deleted too, so it gets a tombstone as well. An item that comes back with the same id drops its tombstone. A sync that the server has confirmed can clear the tombstones it covers.
- **Favorites** are one ordered list, not one row per dua, so they have one `favoritesUpdatedAt` (in `duas`). It is set when the list changes: a dua added to or removed from the favorites, or the order changed. Changing a dua's text does not touch it, and favoriting a dua does not change that dua's `updatedAt`.
- **Dua journal:** a dua has its own `updatedAt`; deleted lists and duas and the time of the last list reorder are kept under `journal-sync`. Untouched starter lists are dated 1970. The ids of lists the account had no room for are kept there too.
- **Not synced:** the built-in duas and pre-made collections, the order of the collections on Home, settings, and reminders.
- **Conflict rule: last write wins** (`winner` in `lib/sync-meta.ts`). If this device and the server both changed the same item, the one with the later time is kept whole, with no mixing of fields. The time of a deleted item is its `deletedAt`, so a delete after an edit wins, and an edit after a delete brings the item back. A missing time is the oldest, and on a tie the server wins. It only applies when both sides have the item.
- **What is waiting to sync:** anything with `updatedAt` after `lastSyncedAt` (kept in `sync`, with the sync switches), the favorites list if its time is later, and every deletion in the lists above. `lastSyncedAt` is the time the last successful sync began, and a confirmed sync drops the deletions up to that time. The screens and the sync thunk use `getUnsyncedInfo` in `lib/sync-status.ts`; see "Backup and Sync" in README_COMPREHENSIVE.md.
- **Clocks:** `updatedAt` comes from the phone's clock. When the server exists it should stamp the time it receives a change (or reject one from far in the future), so a wrong phone clock cannot win every conflict.

## special.json

The special occasions (Ramadan, Dhul Hijjah, Arafah, the Eids, Ashura, ...). An array of `SpecialOccasion` objects (`data/types.ts`). For the days an occasion is on, Explore shows its block in the middle of the grid and Home pins its collection first; on other days neither shows. Dates are Hijri and follow the Hijri date adjustment in Settings. **The order matters:** Explore has one block. With two occasions on at once its title joins both names in the order of this file, so list a season before its day (`dhul-hijjah` before `arafah`, `ramadan` before `laylatul-qadr`). Home pins one collection: the one of whichever of the two starts latest (Arafah over Dhul Hijjah).

| Field | Type | Required | Notes |
|---|---|---|---|
| `id` | string | Required | Unique. Readable (`"ramadan"`, `"dhul-hijjah"`). The pop-up route uses it. |
| `window` | object | Required | `{ month, fromDay, toDay }`: Hijri month (1 = Muharram ... 12 = Dhul Hijjah) and the first and last day, inclusive. Eid el-Fitr: 1 to 3 Shawwal. Eid el-Kabir: 10 to 12 Dhul Hijjah. |
| `leadDays` | number | Required | The occasion starts showing this many days before `fromDay`. Seasons and single days use 2, so nothing shows more than 2 days ahead (the longer countdowns, such as 100 days before Ramadan, only get a pop-up and a notification). Laylatul Qadr, Arafah and the two Eids use `0` (only on their own days), so never more than two occasions are on at once. `0` means only on its own days. |
| `badge` | `"season"` or `"occasion"` | Required | The label under the Explore block: "This season" or "Special occasion". |
| `countdown` | object | Optional | `{ occasion, message }`. Only for occasions that get the countdown pop-up. `occasion` is an `IslamicOccasion` that is a target in `lib/reminders/targets.ts` (`"ramadanStart"`, `"dhulHijjahStart"`): its `countdown` days are the days the pop-up shows. `message` is the pop-up's first line. |
| `celebration` | object | Optional | `{ occasion }`. Only for occasions that get a pop-up on the day itself. `occasion` is the `IslamicOccasion` of that day (`"ramadanStart"`, `"eidAlFitr"`, `"eidAlAdha"`, `"dhulHijjahStart"`, `"dayOfArafah"`, see `occasionOf` in `lib/islamic-season.ts`). The pop-up says what that day's notification says. |
| `replacesTopicId` | string | Optional | The `id` of the regular Explore topic this block takes the place of. Missing: the last topic makes room, so the grid keeps 9 blocks. |
| `explore` | object | Required | The Explore block: the fields of a topic in `constants/explore-topics.ts` (`id`, `label`, `iconKey`, `kind`, ...); its search box says "Search <label>" (the `explore.searchNamed` text), so it has no `searchPlaceholder`. `iconKey` must be a line icon (`LINE_ICON_KEYS`). `articlesTopic` is the topic (or list of topics) whose articles it opens: the occasion's own id (the `topic` of its own articles in `explore_articles.json`), plus another id when it also shows that one (Arafah lists `dhul-hijjah`'s articles, both Eids list the shared `eid` pool). Articles of regular topics are added to an occasion with `alsoIn` in `explore_articles.json`, so an occasion never has to open a whole topic. |
| `collection` | object | Optional | The Home collection: `id` (unique, never clashes with `collection.json` or the user's ids; use a `special-` prefix), `name`, `iconKey` and `duaIds` (ids in `dua.json`, in the order shown). Not listed in the collection pickers. Missing: the occasion only has its Explore block (Ashura). |

The duas of the special collections are normal duas in `dua.json`. A dua that is only in a special collection (`eid-greeting`, `eid-takbir`) has an empty `collection` list.

## explore_articles.json and names_of_allah.json

The short articles of the Explore topics (`explore_articles.json`) and the 99 Names of Allah (`names_of_allah.json`). Both are arrays of `ExploreArticle` objects.

| Field | Type | Required | Notes |
|---|---|---|---|
| `id` | string | Required | Unique inside its topic. Readable for articles (`"what-is-tahajjud"`). For the Names of Allah it is the number of the Name, as a string (`"1"` is Ar-Rahman, `"99"` is As-Sabur): the order of the file, one spelling for everyone, so the translation files never have to guess how a Name is spelled. |
| `topic` | string | Required | The topic it belongs to: an `id` in `constants/explore-topics.ts` (`"tahajjud"`, `"names-of-allah"`, ...). |
| `alsoIn` | string[] | Optional | Other topics that list this article as well, by the same ids as `topic`. This is how one article is in a regular topic and in the special occasions it is about (`voluntary-fasts` is in `ramadan-fasting`, and `alsoIn: ["six-days-shawwal", "ashura"]`). An article written for an occasion has that occasion's id as `topic` (`"ashura"`, `"arafah"`, `"eid-al-fitr"`...); one written for both Eids has `"eid"`. A topic lists its own articles first, then the shared ones. |
| `title` | string | Required | Shown in the list and at the top of the article. |
| `arabic` | string | Optional | The Arabic name, with diacritics. Names of Allah only. Shown on the right of the list row. |
| `dua` | string | Optional | Sample dua, Names of Allah only, from Yaqeen Institute's “The Name I Need” series. English only for now. |
| `meaning` | string | Optional | Short meaning, shown as the list preview. Names of Allah only. Other articles preview their first lines. |
| `body` | string | Required | The article as simple HTML (`<p>`, `<b>`, `<i>`, `<ul>`, `<li>`, headings). Parsed by `lib/rich-text.ts`, so nothing else is rendered. |

The articles are drafts and should be checked by a knowledgeable reviewer before release.

### Themes of the Names

Which Names belong to which theme (the badges that filter the Names list) is not in `names_of_allah.json`. It lives in `constants/name-themes.ts` as a record from theme id to the numbers of its Names (`{ istighfar: ['14', '34', '80', '82'], ... }`), so the data file and its translations stay untouched and a theme can be reviewed in one place. A Name can be in several themes or in none. The label of each theme is `names.theme.<id>` in `locales/en.ts`, `fr.ts` and `es.ts`. The tagging is a judgment call and should be checked by a knowledgeable reviewer before release.

## Translating the data files

These files are the English text. Another app language lists only the fields it translates, by item `id`, in `locales/content/<code>/<same file name>` (for example `locales/content/fr/names_of_allah.json` and `locales/content/es/names_of_allah.json` hold `{ "1": { "meaning": "...", "body": "..." } }`, keyed by the number of the Name). Objects are merged field by field, so `special.json` overlays only `explore.label`, `collection.name`, `countdown.message` and so on. What is not translated stays English. Never translate `id`, `topic`, `arabic`, `arabicText`, `transliteration`, `iconKey`, `duaIds`, dates or the share fields (`type`, `targetId`, `status`). The dua overlay (`dua.json`) holds only the `title` and `info` of pre-made duas; the translation of a dua lives in its own `translations`. Run `npm run check:translations` to list what a language is missing.