# My Dua Collection App: Comprehensive Documentation

> The detailed reference for this project: features, screen specs, data model, conventions and the full to-do list. For an overview with screenshots, see [README.md](README.md).

A comprehensive Islamic dua management application designed to help Muslims organize, memorize, and practice their daily supplications with AI-powered assistance and smart features for special occasions like Ramadan and the 10 days of Dhul Hijjah.

## Table of contents

- [Overview](#overview)
  - [Features](#features)
  - [Screenshots](#screenshots)
  - [Links](#links)
- [App Structure](#app-structure)
  - [Screens](#screens)
  - [Navigation](#navigation)
- [Detailed Screen Breakdown](#detailed-screen-breakdown)
  - [Home Screen](#home-screen)
  - [Search Collections Screen](#search-collections-screen)
  - [Search Screen](#search-screen)
  - [Collection Screen](#collection-screen)
  - [Explore Screen](#explore-screen)
  - [Tasbih Screen](#tasbih-screen)
  - [Bookmark Screen](#bookmark-screen)
  - [Profile Screen](#profile-screen)
- [Dua Features](#dua-features)
  - [Adding Duas](#adding-duas)
  - [Dua Properties](#dua-properties)
  - [Dua Data Model](#dua-data-model)
  - [Collection Properties](#collection-properties)
- [Design System and Conventions](#design-system-and-conventions)
  - [Theming](#theming)
  - [Icon Library](#icon-library)
  - [Search](#search)
  - [PDF Export](#pdf-export)
  - [Project Structure and Naming](#project-structure-and-naming)
- [Key Features](#key-features)
  - [Collections System](#collections-system)
  - [AI Assistant](#ai-assistant)
  - [Special Occasions](#special-occasions)
  - [Smart Reminders](#smart-reminders)
  - [Month Mode](#month-mode)
  - [Toasts](#toasts)
  - [Backup and Sync](#backup-and-sync)
  - [Share Features](#share-features)
    - [Receiving shares and managing kindred](#receiving-shares-and-managing-kindred)
- [Technical Stack](#technical-stack)
  - [Built with](#built-with)
  - [Planned integrations](#planned-integrations)
- [Design Inspiration](#design-inspiration)
- [To do](#to-do)
- [Author](#author)

## Overview

### Features

Users should be able to:

- **Dua Management:**
  - Add duas through image upload (OCR), manual entry, or AI assistance
  - Organize duas into multiple collections (like Instagram saves - a dua can belong to several collections)
  <!-- - Access Arabic text, transliteration, and translations with word-by-word analysis down to root words -->
  <!-- - Listen to audio recitations of duas -->
  - Track recitation with customizable tasbih counters (preset and custom)
  - Edit and delete user-created duas

- **Smart Organization:**
  - Create and manage custom collections
  - Reorganize collections with drag and drop (priority collections stay at top-left)
  - Filter collections: My Collections, Pre-made Collections, All Collections
  - Filter a collection or the favorites by surah or hadith name
  <!-- - Switch between grid and list views -->
  - Sort duas by date added, alphabetical, or custom order
  - Bookmark favorite duas for quick access

- **AI Features:**
  - Get dua recommendations based on situations
  - Ask questions about Islamic concepts
  - Generate custom duas for specific needs
  - Receive contextual explanations and commentary
  - Chat interface with conversation history
  - Suggested prompts for common queries

- **Special Occasions:**
  - Automatic Ramadan mode with special reminders and priority collection
  - Dhul Hijjah mode for the blessed 10 days
  - AI-powered priority collections during special Islamic months
  - Ramadan countdown timer
  - Context-aware dua suggestions

- **Learning Tools:**
  <!-- - Word-by-word translation with root word analysis (tap any word) -->
  - Historical context and scholarly commentary
  - Hadith and Quranic references
  - Benefits and virtues of each dua
  - "When to recite" guidance for occasions/timing

- **Additional Tools:**
  - Plain tasbih counter
  - 99 Names of Allah
  <!-- - Personal dua list/notepad (bullet points for personal duas) -->
  - Habits and life tracker
  - Islamic calendar date display
  - Search functionality

- **Sharing & Export:**
  - Generate beautiful dua cards with Arabic text, translation, transliteration, and app watermark. Done: see [Share Features](#share-features)
  - Share to social media and messaging apps (WhatsApp, Instagram, Facebook, X, Telegram, Messenger, and any other app through the system share sheet)
  - Save the card as an image; copy the dua's text with the copy icon on the Dua screen
  - Share with your **kindred** (people you share duas with, in groups such as Family, Friends, Mosque and Classmates), or with someone by their user code. Done, including receiving (accept or decline), Manage kindred, Sent shares and sharing a whole collection: see [Receiving shares and managing kindred](#receiving-shares-and-managing-kindred)
  - Print entire collections (from the share sheet that opens after a PDF export)
  - Download collections in PDF format with source and background for each dua (with customizable options). Done: see [PDF export](#pdf-export)

- **Notifications:**
  - Daily dua reminders (customizable)
  - Ramadan-specific reminders (pre-Iftar, Suhoor, Taraweeh, last 10 nights, Zakat al-Fitr)
  - Custom notification schedules

- **Responsive Design:**
  - View optimal layout depending on device's screen size
  - Grid/list view toggle for collections
  - Adjustable font sizes for Arabic text
  - Dark/light mode appearance

### Screenshots

The screen designs are in [README.md](README.md#screens--functionality) (the images are in `public/readme/`).

### Links

- Repository URL: [https://github.com/Hikmahx/my-dua-collection](https://github.com/Hikmahx/my-dua-collection)
- Live App URL: [App Store/Play Store URL]
- Documentation: [Documentation URL]

## App Structure

### Screens

The app consists of **5 main screens** accessible via bottom navigation:

1. **Home** - Collections hub with grid/list view
2. **Explore** - Discovery, search, the Dua journal, and Islamic tools
3. **Tasbih** - Simple counter for dhikr
4. **Bookmark** - All saved/favorited duas (the Favorites tab)
5. **Settings** - Settings, notifications, and personal content

Opened from these screens (no bottom bar): the **Search** screen, from **Search all duas** in the Home filter menu, the **Collection** screen, from a collection card on Home, and the add-dua modal, from the "+" button on Home or from **Add duas** in the Collection screen's [Edit collection sheet](#edit-collection-sheet).

### Navigation

**Bottom Navigation Bar:**
- Home
- Explore
- Tasbih
- Bookmark
- Settings

## Detailed Screen Breakdown

### Home Screen

**Primary Purpose:** Collections management hub

**Layout Components:**
- **Top Bar:**
  - Filter icon (top right): opens a dropdown with a **Search** section (**Search collections**, which opens the [Search Collections Screen](#search-collections-screen), above **Search all duas**, which opens the [Search Screen](#search-screen)), a **Manage** section (**Reorder**, see below) and the **Appearance** section (Dark / Light) beneath them. The menu is the shared `AppearanceMenuButton`; the Search section is `useSearchMenuSection` (`hooks/use-search-menu-section.ts`), passed as `extraSections` together with the Manage section, and a screen opens once the dropdown has closed (`AFTER_MODAL_CLOSE_MS`). The **Manage** section is `useManageMenuSection` (`hooks/use-manage-menu-section.ts`) and its **Reorder** option is `useReorderMenuOption` (`hooks/use-reorder-menu-option.ts`); the dua lists' menu (Favorites, collections) uses both too
  - Grid/List view toggle

- **Tabs/Filters:**
  - My Collections
  - Pre-made Collections
  - All Collections

- **Priority Collection Card (Top-Left):**
  - The collection of a special occasion that is on (Ramadan, Dhul Hijjah, Ashura, ...), see [Special Occasions](#special-occasions). Outside those days no collection is pinned
  - Always remains at top-left position, also while reordering: it cannot be dragged and no collection can be dropped before it (the ids come from `useSpecialOccasions` and go to `orderCollections` and the `lockedCount` of `ReorderableGrid`)
  - A gold border and a pin icon (`pinned` on `CollectionCard`) show its priority status. While reordering, the hint says which collection stays first
  - While a special occasion is on, the featured dua banner shows the occasion's icon instead of the mosque (`artIconKey` on `FeaturedDuaBanner`)
- **Featured dua banner:** shows the dua of the day, the same one as the daily reminder (see [Smart Reminders](#smart-reminders)). Its Arabic must have `FEATURED_MIN_ARABIC_LETTERS` to `FEATURED_MAX_ARABIC_LETTERS` letters (10 to 35, in `constants/daily-dua-config.ts`; only letters count, not diacritics, spaces or punctuation, `arabicLetterCount` in `lib/daily-dua.ts`), so it is never too short or too long for the card. The maximum is the length of the full salawat, the Friday dua. On each of the 3 days of Eid the banner shows the takbir of Eid (`EID_DUA_ID`, 54 letters, so it fits) instead, and Eid wins over Friday; these fixed duas are never skipped for length or collection. The dua of the day only comes from duas that have both a source and a reference, and from the collections listed in `DAILY_DUA_COLLECTION_IDS` (same file; both rules are in `isDailyDuaCandidate` in `lib/daily-dua.ts`), the collections being an allowlist, so a collection added later (death, travel, daily life) is never picked until it is added there. When the dua of the day does not fit, the banner uses the next dua in the rotation that does (`featuredDuaOfTheDay`), so the reminder is unchanged. It changes at midnight (`useToday`). If no dua fits, the banner is hidden
  - User can reorganize other collections but this stays fixed

- **Collections Grid/List:**
  - User-created collections
  - Pre-made collections (Quranic Duas, Morning Adhkar, Evening Adhkar, Ramadan Duas, Travel, Sleep, Food & Drink, etc.)
  - Reorganizable via drag and drop (**Reorder**, below)
  - Each collection shows:
    - Collection name and cover
    - Tiny number badge showing dua count
    - Preview of included duas
  - Tapping a collection opens the [Collection Screen](#collection-screen)

- **Reorder collections:** tapping **Reorder** in the filter menu puts the grid in reorder mode. The bell and filter icons are replaced by **Done** (the shared `DoneButton`, `components/ui/done-button.tsx`, also used by the dua lists), the tabs and the "+" button are hidden, and every collection is shown (reordering ignores the tabs, like the dua lists put search aside). A hint says "Press and hold a collection, then drag it to a new place". The whole card is the handle: press and hold it, then drag it to another place (the cards in between slide aside, and a card dropped between two cells takes the nearest one). The page scrolls by itself when a card is held near the top or bottom, and screen readers get "Move up" and "Move down" actions on every card. Tapping a card does nothing while reordering. Each drop is saved right away (`setCollectionOrder`), and **Done** goes back to the normal grid. This is the shared `ReorderableGrid` (`components/ui/reorderable-grid.tsx`)
  - **How the order is stored:** `order` in `collectionsSlice` is the ids of every collection (pre-made and the user's) in order. It is saved on the device as `collection-order:v1` (`lib/collections-storage.ts`, `useCollectionsPersistence`), next to `collections:v1`, which is unchanged, so nothing needs converting. It is read with `orderCollections` (`lib/collection-utils.ts`): collections missing from it (new ones, never-arranged ones) go last, ids of deleted collections are ignored, and pinned collections come first. `normalizeOrder` (`lib/list.ts`) does the tidying, and the favorites' order uses it too. Creating, deleting or receiving a collection therefore needs no change to the order. The order is only about Home: the collection pickers and the add-dua pills keep listing the pre-made collections first

- **Fixed "+" Button:**
  - Always visible on home screen
  - Opens modal with three options:
    1. Image Upload
    2. Manual Entry
    3. AI Assistant

### Search Collections Screen

Opened from **Search collections** in the Home filter menu (route `app/search-collections.tsx`, screen `components/search/collection-search-screen.tsx`). A back arrow, the title, a count and a search box that is focused on open, above the same cards as Home (every collection, in the user's order, the special occasion's one first). Typing narrows them by name (`useSearch`); tapping a card opens the collection.

Home and this screen share `useCollectionCards` (order, pinning and dua counts), `useCollectionGrid` (columns and card width) and `CollectionGrid` (`components/ui/collection-grid.tsx`).

### Search Screen

Opened from **Search all duas** in the Home filter menu (route `app/search.tsx`, screen `components/search/search-screen.tsx`). It opens over the tabs, so there is no bottom bar.

- **Header:** back arrow, "Search duas" and a count such as "35 duas" that follows the results
- **Search box:** focused on open. It matches the title, transliteration, Arabic, every translation, the tags, the notes (`info`, as plain text), the names of the collections the dua is in, and the surah and hadith names (`duaSourceSearchFields` plus the notes and collection names, worked out once per dua in the screen; see [Search](#search)). Every word of what is typed must match, in any of those fields
- **Filters:** a row of chips under the box, one per dropdown: **Collection**, **Tag**, **Source** and **Origin** (a chip is left out when no dua has a value for it). Tapping a chip opens a bottom sheet (`MultiSelectSheet`, the Tasbih picker's look) where several values can be ticked, with how many duas have each. Lists of 8 or more options get a search box. **Clear** unticks that filter and **Done** closes the sheet. A chip with ticks lights up and shows how many ("Tag · 2"), and **Clear all** at the end of the row resets every filter
- **What each filter lists:**
  - **Collection:** the pre-made collections and the user's own, from A to Z
  - **Tag:** the most used first
  - **Source:** a **Surah** group (in Quran order) and a **Hadith** group (A to Z), taken from the reference with the same helpers as the Collection screen's filter (`getDuaSource`, `compareSources` in `lib/dua-utils.ts`)
  - **Origin:** Built-in, Added by me, Written by AI, From a picture, Shared with me. A dua that ships with the app counts as Built-in whatever its stored `origin` says (dua `4` ships as `manual`)
- **How they combine:** within one filter any ticked value is enough; across filters a dua must match every filter that has something ticked; then the text search runs on what is left. The options come from all duas, so they do not shrink while filtering. A ticked value that no dua has any more (for example the last dua with that tag was deleted) is dropped
- **Results:** the shared `DuaListRow` with the collection pills. Tapping one opens the Dua screen with `list = 'search'` (`SEARCH_LIST_ID` in `constants/dua-config.ts`) and the ids of the results, so the user swipes through them, and the title reads "Search duas"
- **Empty states:** "No duas yet" when there are no duas, "No duas found" when the text or the filters match nothing

**Code:** `lib/dua-search.ts` is pure and has one `FACETS` entry per filter (what a dua has for it, how an option is named, how the options are ordered), plus `buildFacetOptions` and `filterDuas`. To add a filter, add its key to `FacetKey`, one `FACETS` entry and a `search.facet.<key>` text; `FACET_KEYS`, the empty selection and the chips follow from that. `useDuaSearchFilters` (`hooks/use-dua-search-filters.ts`) holds what is ticked and returns the filtered duas and one `facet` per chip. The text search is the usual `useSearch`, run on the filtered duas.

### Collection Screen

**Primary Purpose:** The duas of one collection

Opened by tapping a collection card on Home (route `app/collection/[id].tsx`, where `id` is the collection id, e.g. `Quranic`). It opens over the tabs, so there is no bottom bar.

**Layout Components:**
- **Header:**
  - Back arrow
  - Collection name
  - Count of duas under the name ("11 duas"). While a filter is on it adds the filter, e.g. "3 duas · Bukhari"
  - Search icon: opens a search field under the header, and closes and clears it when tapped again. It also finds duas by surah and hadith name (see [Search](#search))
  - Filter icon: opens a menu with a **Manage** section (**Edit collection** and **Share collection**), then the source filter section (see below), then Appearance, then an **Export** section (**Export as PDF**, see [PDF export](#pdf-export))
- **Manage section:**
  - **Edit collection** opens the [Edit collection sheet](#edit-collection-sheet), a bottom sheet with Reorder duas, Add duas, Edit a dua, Select duas, Edit name and icon and Delete collection. It is not shown for pre-made collections, because only collections the user made can be edited
  - **Share collection** opens the share sheet (see **Sharing a collection** under the sharing section below). It is only there for a collection the user made that has duas (it sends the collection to kindred); pre-made collections have no Share entry
- **Filter by source:**
  - The section is named after what the collection has. With both surahs and hadith it is **Filter**, holding a **Surah** group (the surahs found, in Quran order) and a **Hadith** group (the hadith collections, such as Bukhari and Tirmidhi, from A to Z), each with a small label. With only surahs, the section is just **Surah**; with only hadith, just **Hadith**, and the options are listed directly with no extra label. With neither, there is no section
  - The section has a maximum height (about five rows). A long list, such as every surah favorited, scrolls inside the section while Manage and Appearance stay in place
  - One filter at a time: pick a surah or a hadith, and tap it again to clear it. A gold dot on the icon shows a filter is on
  - The hadith name is the text before the number in the reference (`Bukhari 6324` gives `Bukhari`)
- **List of duas:** one numbered row per dua, with
  - The number in a circle
  - The dua title
  - The source under the title, e.g. `Al-Baqarah · 2:201` for the Quran (surah name from `constants/surah-names.ts`, verse ranges with an en dash) or `Hadith · Qudsi 234`. Left out when the dua has no source
- **Empty states:** "No duas in this collection yet", or "No duas found" while searching
- **Planned:**
  - Collection description
  <!-- - Grid/list view toggle -->
  <!-- - Sort options: Date added, Alphabetical, Custom order -->
  - Share entire collection button
  - <!-- Print entire collection button: available from the share sheet after Export as PDF -->
  - Tapping a row opens the dua (see [Dua Features](#dua-features))

The list is built from shared parts (`DuaListScreen`, `DuaListRow` in `components/dua-list/`, `ScreenHeader`, and the `useSourceFilter` hook), which the [Bookmark Screen](#bookmark-screen) uses too. Dragging rows into a new order is the shared `ReorderableList` (`components/ui/reorderable-list.tsx`), used by Favorites and by the Collection screen's **Reorder duas**. The Home grid uses `ReorderableGrid` (`components/ui/reorderable-grid.tsx`) for the same thing. Both are thin: the drag itself is the `useDragReorder` hook (`hooks/use-drag-reorder.ts`: what is held, where the others go, scrolling near the edges, "Move up / down" for screen readers, locked first items) and each item is a `SortableItem` (`components/ui/sortable-item.tsx`: where it sits, sliding and lifting). A list is a grid with one column. The math is in `lib/reorder.ts` (`GridLayout`, `slotX`, `slotY`, `indexFromPoint`, `moveTo`). A collection the user made shows its duas in the order they chose (see below).

### Edit Collection Sheet

**Primary Purpose:** Change a collection the user made, and the duas the user added to it: put its duas in a new order, add duas, edit a dua, take duas out of the collection or delete them for good, rename it, or delete it

Opened from **Edit collection** in the Collection screen's menu (built in `components/collection-edit/`, used by `app/collection/[id].tsx`). There is no separate screen: the sheet is a `BottomSheet` (`components/ui/bottom-sheet.tsx`) that opens once the dropdown has closed (two native modals cannot overlap on iOS, see `AFTER_MODAL_CLOSE_MS`). The colors are in `constants/collection-edit-theme.ts` (light and dark).

**The sheet (`EditCollectionSheet`)** lists, each with an icon, a title and a line of help:
- **Reorder duas:** closes the sheet and puts the list in reorder mode. Every row gets a grip (six dots). Press and hold it, then drag the row to a new place; the list scrolls by itself near the top and bottom, and screen readers get "Move up" and "Move down" actions. Each drag is saved right away (`reorderCollection`), and **Done** (where the icons were) goes back to the normal list. Search and the filters are put aside while reordering. Dimmed with fewer than two duas
- **Add duas:** opens the add-dua sheet ("Choose how you'd like to add your dua") and the new dua goes into this collection (the `collection` param of `/modal`; see [Adding Duas](#adding-duas)). This used to be **Add dua** in the dropdown
- **Edit a dua:** closes the sheet and opens **Choose a dua to edit** (`EditDuaPicker`, the Tasbih picker sheet with a search box) listing the duas of this collection that the user added (pre-made duas are read only, so they are not listed; the row is dimmed when there is none). Picking one opens the add-dua form in edit mode (below). The change applies to the dua itself, so it shows in every collection and in Favorites
- **Select duas:** closes the sheet and puts the list in select mode. The whole list is shown (search and the filters are put aside), the header says "N selected" with **Cancel** on the right, and tapping a row ticks it (a round tick box at the end of the row) instead of opening the dua. Under the list (`SelectActionBar`) are two buttons. **Remove N duas from collection** is dimmed until something is ticked. **Permanently remove N duas everywhere** only appears when some ticked dua is one the user added, and N counts only those. Dimmed in the sheet when the collection has no duas
- **Edit name and icon:** `CollectionFormDialog` (`components/collection-edit/collection-form-dialog.tsx`), the same dialog that creates a collection, filled with the collection's name (up to 40 characters) and icon. **Save changes** is dimmed while the name is empty or already used by a pre-made collection or another of the user's (the collection's own name, in other capitals, is fine, so only changing the icon works too). Saving dispatches `updateCollection` and shows "Collection updated"; nothing is saved when neither the name nor the icon changed
- **Delete collection:** in red, under a divider. Asks first (see below)

**"Are you sure?" dialogs** (both are `DestructiveDialog`: a title, an explanation, a red button and a quiet keep button; tapping outside or the back button keeps things as they are):
- **Remove duas** (`RemoveDuasDialog`): "Remove this dua?" or "Remove 3 duas?". It says the duas are taken out of this collection only and stay in the dua library and in the user's other collections. **Remove from collection** removes them (`removeDuasFromCollection`), shows a toast and leaves select mode. **Keep duas** goes back to the selection. Before this dialog, a check (`getOnlyHereDuaIds` in `lib/collection-utils.ts`) refuses the removal with an alert when a selected dua is one the user added and is in no other collection: it has to be in at least one (the same rule as the **Save to collection** sheet), so the user is told to add it to another collection first or remove it permanently. The rule is enforced in the data layer too: **Remove from collection** goes through the `takeDuasOutOfCollection` thunk (`redux/thunks.ts`), which changes nothing and returns false in that case
- **Remove every dua:** when every dua is ticked, the dialog says "Remove every dua?" and that the collection will be deleted too, because a collection cannot be empty. **Remove and delete collection** deletes it (`removeCollection`) and returns to Home
- **Permanently remove** (`PermanentDeleteDialog`): "Permanently remove 2 duas?". Only the duas the user added are deleted; ticked pre-made duas just leave this collection (the dialog says so, with how many). It also says how many other collections lose a dua, which collections would be left empty and are deleted with it (by name, `previewDuaDeletion`), whether this collection goes too, and that people the dua was shared with keep their own copies. It then asks the user to type the confirmation word (`permanentDelete.confirmWord`, "yes", ignoring capitals); the red **Permanently remove** button stays dimmed until it matches. Confirming runs the `deleteUserDuas` thunk (`redux/thunks.ts`), which dispatches `removeDua` for each id that is a real dua and not pre-made: the dua leaves the library, Favorites and every collection, and a collection left with no dua is deleted. Other places that hold a dua id cope with it being gone: Tasbih falls back to the default dhikr, an old reminder notification just opens nothing, and a pending share of it shows as no longer available
- **Delete collection** (`DeleteCollectionDialog`, refused first when a dua the user added is in no other collection: the same "Add to another collection first" alert as Remove from collection, via `getOnlyHereDuaIds`, and enforced again by the `deleteUserCollection` thunk, so a dua the user added is never left in no collection): "Delete My Dhikr?" explains that the collection and its order are deleted and the duas stay in the dua library. **Delete collection** deletes it and returns to Home. **Keep collection** closes the dialog

**Edit mode of the add-dua form.** `/modal` with the param `edit` (a dua id) is the same form as adding a dua, with these differences: it opens on the filled-in form (no choice of image, AI or manual), the heading says **Edit dua**, the **New / Existing** dropdown and the collection field are not shown (the dua stays in the collections it is in; the **Save to collection** sheet changes those), and the button says **Edit dua**. The duplicate-Arabic check still runs, but only when the Arabic text was changed, and it ignores the dua being edited (otherwise it would match itself). If the new Arabic is the same as, or very close to, another dua, a dialog asks **Keep editing** or **Save anyway** (the same check as adding a dua, see Adding Duas). Saving dispatches `updateDua` with the original dua plus the changed fields, so the id, where it came from (`origin`), Favorites and anything the form does not show are kept. Only the translation in the language chosen in Settings is edited; other languages stay. The note is only rewritten when it was changed, so formatting the form cannot show is not lost. If the dua is missing or pre-made, the form closes.

The state of all of this (which mode is on, the ticked ids, which dialog is open) lives in `app/collection/[id].tsx`. `DuaListScreen` only draws the modes: it takes `reordering` / `onReorderingChange` (when the parent decides when reordering starts, the dropdown has no **Reorder** of its own, unlike Favorites), `selectMode` (`DuaListSelectMode`: `active`, `selectedIds`, `onToggle`, `onCancel`) and a `footer` (the `SelectActionBar` with the red button).

**How collections are stored:** a collection the user made has its own list of dua ids in order (`duaIds`), unlike a pre-made one, whose duas are the ones that name it in `collection`. Because of that, a dua can be in a collection without changing the dua, and built-in duas can be in one. They live in `collectionsSlice` and are saved on the device as `collections:v1` (`lib/collections-storage.ts`, `useCollectionsPersistence`). A dua deleted from the library leaves every collection, and a collection that had only that dua is deleted with it. **A collection cannot exist without a dua**: collections are created only together with their first dua, from the add-dua form (the "+" pill) or from the Dua screen's **Save to collection** sheet (**New collection**). Both go through one all-or-nothing step: the `createDuaInCollections` / `saveDuaCollections` thunks (`redux/thunks.ts`) check the rule and dispatch a single action (`addDuaWithCollections`, or `setDuaCollections` in `collectionsSlice`), so a cancelled or failed add can never leave a collection without a dua or a dua without a collection. Pre-made collections are read only, so a dua can only be added to collections the user made. The rule is also enforced when data is read and edited: saved collections with no duas are dropped on launch (`sanitizeCollections`), and removing the last duas of a collection (Edit collection > Select duas) deletes the collection after asking, and a dua the user added cannot be taken out of its last collection (it can only be deleted for good) (the reducer `removeDuasFromCollection` also deletes a collection it leaves empty). Collections are saved to the device immediately (not after a delay), together with the duas.

**Collection names** follow one rule everywhere: not empty, and not the name of another collection (pre-made or the user's), ignoring capitals and extra spaces. The check is `validateCollectionName` in `lib/collection-utils.ts` (it returns the cleaned-up name, or `empty` / `taken`, and `COLLECTION_NAME_ERROR_KEYS` gives the message), used by `CollectionFormDialog` (new collection and edit name and icon) and the accept-shared-collection dialog. The data layer enforces it too, so it holds whichever screen sends the action: the `updateCollection` reducer ignores a taken name, and the thunks that save a dua or accept a shared collection (`createDuaInCollections`, `saveDuaCollections`, `saveExistingDuasToCollections`, `receiveSharedCollection`) refuse a new collection whose name is empty, taken, or the same as another new one in the same save.

**Duas this phone doesn't have.** Collections and favorites store only dua ids, and each phone looks the dua up in its own library. Sometimes it can't find one: for example, you favorite a built-in dua added in a newer version of the app, and your other phone hasn't been updated yet.

The app then keeps the id and simply doesn't show it. Deleting it would be a mistake, because once sync is connected that deletion could reach your other phones. The dua appears as soon as the phone has it.

- Reordering a collection or favorites keeps the hidden ids, at the end.
- Ticking every dua you can see and removing them does not delete a collection that still holds a hidden one.
- An id is removed when you delete that dua on this phone, and it goes with its collection if you delete the collection.
- A collection's dua count includes hidden ids, so it can be higher than the number of rows.

#### Save to collection sheet

Opened by the **+** in the Dua screen's bottom bar (`components/dua-screen/save-to-collection-sheet.tsx`, on `components/ui/bottom-sheet.tsx`), in the style of TikTok's collections sheet:
- **New collection** is the first row; tapping it turns it into a name field (tick to confirm, cross to cancel). A name that is typed but not confirmed still counts when **Done** is tapped.
- Below it are only the collections the user made (pre-made ones are read only), each with an icon, its dua count and a tick circle. Tick one or more.
- The ticks are a draft. **Done** saves them; closing the sheet any other way drops them, and a new collection made in the sheet is not created.
- A dua the user added must stay in at least one collection (a message explains it). A built-in dua can leave them all, because it is in a pre-made collection.
- Unticking a collection that holds only this dua asks first: it will be deleted, because a collection cannot be empty.

### Explore Screen

**Primary Purpose:** Discovery, search, and Islamic tools

**Top Section:**
- **Dua journal:** the first tile of the topics grid (it replaced the Ask DuaAI chat)
- **Search Bar:** Universal search for duas

**Special Occasion Cards (built):**
- While a special occasion is on, **one block** takes the middle cell (5th of 9) with a gold border, a greener icon box and a small label under the name ("This season" or "Special occasion"). With two occasions on at once the block carries both names ("Dhul Hijjah & Arafah", "Ramadan & Laylatul Qadr") and opens the articles of both. It replaces the topic named in `replacesTopicId` (Ramadan replaces "Ramadan & other fasting", Dhul Hijjah replaces "Hajj & Umrah"), or the last topic when none is named (Ashura pushes out "Habits and Life"), and the other topics shift so there are still 9. Outside those days the grid is unchanged. See [Special Occasions](#special-occasions)

**Features Grid/List:**
- **My Dua List/Notes:** Personal bullet-point notepad for duas
- **99 Names of Allah:** Reference guide
- **Tasbih (Plain):** Simple counter link
- **Favorites:** Bookmarked duas with collection indicators
- **Habits and Life:** Habit tracking feature
- **Search:** Deep search functionality

**Search Features:**
- Search by Arabic text
- Search by meaning/occasion
- Search by tags
- Browse by collection

**Current implementation (built):**
- Header with the "Explore" title and a filter icon that opens the Appearance menu (Dark / Light); Home's menu has the same Appearance section with a Search section above it
- Search bar with a clear button. It filters the topics by name and shows "No topics found" when nothing matches (it sits on a full-width band in light mode)
- 3x3 topics grid (defined in `constants/explore-topics.ts`, in reading order): Dua journal, Names of Allah, Sunnah, Tahajjud, Hajj & Umrah, Ramadan & other fasting, How & when to make Dua (`how-when-dua`), Tawakkul & Yaqeen, Habits and Life. Dua journal is a tile of the grid, in the first cell. Topics are only a row in that file plus articles in `data/explore_articles.json`, so moving content between topics means changing the `topic` of its articles: the Duha and Ishraq prayers are articles of Sunnah, and the three Hijamah articles are in Habits and Life (`cupping-cup` stays a selectable collection icon)
- The grid takes all the remaining height between the search bar and the bottom tab bar. Each row is at least 130 tall (the screen scrolls on short devices), and the grid always shows at least 3 rows, even while searching, so the grid lines and background still fill the screen
- Cells alternate between two shades (checkerboard): `#043340` at 50% and `#063743` at 70% in dark mode. In light mode the cells frost the pattern behind them with white at 50%
- Pattern background behind the cells: `assets/images/cards-bg-dark.svg` and `assets/images/cards-bg-light.svg`, switched with the theme
- Each cell shows its icon in a 56x56 rounded box (translucent teal in dark mode, solid emerald `#066653` with the gold icon in light mode) and the topic name in the Berkshire font
- Every Explore color for both modes lives in `constants/explore-theme.ts` (including the special block's border, icon box and label)
- The themes the Names of Allah can be filtered by live in `constants/name-themes.ts`: a record from theme id (`istighfar`, `mercy`, `rizq`, ...) to the numbers of its Names, plus `getNameThemes` for the other direction. Labels are `names.theme.<id>` in the locales. The Names list filters by them (see Topic list above)
- Tapping a topic opens its screen. Explore is a stack inside the tab (`app/(tabs)/explore/`), so these screens keep the tab bar:
  - **Topic list** (`explore/[topic]`, `components/explore/article-list-screen.tsx`): back arrow, title, a search box and one row per article (title and a one-line preview). Every topic except the Dua journal uses it. The Names of Allah rows show the Arabic name on the right (all other rows show a chevron) and, only while a search or a theme filter is active, their number (the `id`) before the title, in gold. The Names topic also has the theme filter: a sideways-scrolling row of chips under the search box (`NameThemeFilterRow` in `components/explore/name-theme-filter.tsx`), **All** first, then one chip per theme, always visible and scrolled to keep the chosen chip in view. Chip sizes are in `CHIP_SIZE` in that file: a regular size, and a smaller one for the `xs` and `sm` size classes (`breakpoint` from `useResponsive`). The filter is single-select: `useNameThemeFilter` keeps the one chosen theme (`NameThemeId | null`; tapping the chosen chip again or **All** unchooses it) and `filterByTheme` (`lib/explore-utils.ts`) keeps the Names in that theme, before the text search runs Typing a number ("12") finds that Name exactly (`findArticlesByNumber` in `lib/explore-utils.ts`; any other text searches the title, Arabic name and meaning as usual)
  - **Article** (`explore/[topic]/[article]`, `components/explore/article-pager.tsx`): the topic's articles (all 99 Names for the Names of Allah) as pages in a `HorizontalPager` (`components/ui/horizontal-pager.tsx`, the one pager of the app: the Dua screen uses it too), opened on the one that was tapped. Swiping from side to side moves to the previous or next article; the header (back arrow and title) stays put and follows the page (`getArticleHeading` in `lib/explore-utils.ts`: "12. Al Bari'" for a Name, from its `id`, the topic's title for an article). When the Names list is filtered by a theme, the list passes it to the route as the `theme` param and the route builds the pager's list with `filterByTheme`, so swiping stays within that theme. Each page (`article-page.tsx`) scrolls up and down on its own, and only 3 pages are mounted at a time (`PAGES_MOUNTED`) because every Name has an image. The page shows the title and the text, drawn with `RichText` (`article-content.tsx`)
  - **Dua journal** (`explore/dua-journal`, `components/journal/journal-screen.tsx`): back arrow, the topic's name as the title, a three-dot menu and the Explore backdrop, with the user's lists in one box (name and a chevron). A new journal starts with five empty lists (`PREMADE_JOURNAL_LISTS` in `constants/journal.ts`: General, My dua for Arafah, My dua for Ramadan, My dua for gratitude, My tahajjud dua; their names follow the app language until the user renames one). At most 10 lists (`MAX_JOURNAL_LISTS`): at 10 the "New list" button at the bottom is disabled. The three dots offer **Delete list** (a red minus on every row, then a confirm dialog) and **Reorder list** (a grip on every row, drag; "Done" ends it). "New list" asks for a name (not empty, not one another list has, 40 characters at most)
  - **A Dua journal list** (`explore/journal-list?id=...`, `components/journal/journal-list-screen.tsx`): the duas as bullet points. Tapping a bullet edits it, "Add dua" at the bottom adds one. The three dots offer **Rename list**, **Add dua**, **Delete dua** (a red minus on every bullet, with a confirm dialog), **Copy list** (every dua as a bullet point, one per line), **Share list** and **Reorder duas** (a grip on every bullet; a long dua is cut to two lines while arranging, because the drag list needs rows of one height). Options that have nothing to act on are left out (no Delete, Copy or Share on an empty list, no Reorder with fewer than two duas)
  - **Sharing a list** (`components/share/share-journal-sheet.tsx`): the same sheet as a dua's (kindred, groups, a user code), but the bottom row (`share-list-actions-row.tsx`) has only the social apps and More, which send the list as text (`shareTextToApp` in `lib/share/social-share.ts`; an app that takes no text alone, like Instagram, falls back to the system share sheet). Save image, Copy text and Card are left out because a list has no picture. The list goes to Shared with you as a share of type `journal`; the person must have fewer than 10 lists to accept it (`use-accept-journal-list.ts`: with 10 they are told to delete one and the share stays pending; a name they already have becomes "Name (2)")
  - **Journal data and state:** `redux/reducers/journalSlice.ts` (lists, each with its duas), saved by `hooks/use-journal-persistence.ts` / `lib/journal-storage.ts` (key `journal:v1`, restored before the app shows). `hooks/use-journal.ts` is what the screens use. Synced with the rest (see Backup and Sync). It replaced the Ask DuaAI chat, which was removed with its code (`components/chat/`, `lib/duaai.ts`, `constants/chat-theme.ts`). The tab bar still hides while the keyboard is open (`tabBarHideOnKeyboard` on the Explore tab) because the journal has text boxes
  - **Starter lists:** an empty starter list that kept its name is dated 1970, so any real copy of it wins a sync.
  - **How a topic opens:** `getTopicHref` and `hasOwnScreen` in `constants/explore-topics.ts` are the one place that knows which kinds of topic have their own screen (`TOPIC_SCREENS`: today only `journal`); the grid and `explore/[topic]` both use them, so a new screen is one entry there plus its route file. The grid cells take any collection icon (`CollectionIconKey`), sized with `collectionIconNativeSize` (`components/icons/collection-icons`)
- **Name of Allah page** (`components/explore/name-content.tsx`): arch (`assets/images/names-arch.png`, rendered from the design SVG because react-native-svg cannot draw its texture filter), Arabic name, meaning, explanation and, when the name has a `dua`, the dua with a Source modal (`constants/name-source.ts`). The numbered title is in the pager's header. It is one page of the same `ArticlePager` as the articles, so the Names and the articles swipe the same way
- The articles are data, not code: `data/explore_articles.json` (the topics) and `data/names_of_allah.json` (the 99 Names), described in `DATA.md`. They are drafts to be reviewed before release

### Tasbih Screen

**Primary Purpose:** Simple dhikr counter

**Features:**
- Large number display (shakes when the counter reaches its goal)
- Tap to increment
- Reset button
- Clean, distraction-free interface
- Optional vibration/sound feedback

### Bookmark Screen

**Primary Purpose:** Quick access to saved duas

**Features:**
- All bookmarked/favorited duas, in the same list design as the [Collection Screen](#collection-screen) (numbered rows with the title and source, and the "N duas" count under the title)
- Shows which collections each dua belongs to, as small pills under the source: up to 2, then "+N" for the rest
- Search and filter icons in the header, the same as the Collection screen: search also finds duas by surah and hadith name, and the filter menu has a **Reorder** option, then the source filter (Filter, Surah or Hadith, as above), then Appearance. There is no back arrow, because it is a tab
- **Reorder:** the user decides the order of their favorites. Tapping **Reorder** (dimmed with fewer than two favorites) shows a grip (six dots) on every row. Press and hold it, then drag the row to a new place; the list scrolls by itself near the top and bottom, and screen readers get "Move up" and "Move down" actions. Each drag is saved right away, and **Done** (where the icons were) goes back to the normal list. While reordering, search and the filters are put aside so the whole list can be arranged, and the collection pills are hidden so every row is the same height
- **The order is used everywhere:** the Favorites list shows the favorites in this order, and the Dua screen goes through the same list, so when one dua is finished the next one is the next favorite in the order the user set. A dua that is newly favorited goes at the end, and an unfavorited one leaves the order
- **How the order is stored:** `favoriteOrder` in `duasSlice` (ids in order). The saved copy keeps it as `favoriteIds` in `duas:v2` (this was already a list, so no new version: favorites saved before this update start in the order they were in). It will be the `position` of each `user_favorites` row (see `data/README.md`)
- Empty state: "No favorite duas yet"
- Grid/list view toggle
- Quick access to dua details
- Remove bookmark option

### Profile Screen

**Primary Purpose:** Settings and personal content

**Sections:**

1. **Personal Content:**
   - Profile details (name and avatar). Without signing in, the app starts as **Guest**: the name shows as "Guest" with the default avatar until the user changes it, and any change is saved on this device only. Signing out goes back to the guest profile

   - **Delete account** (built, signed in only): under Sign out on the profile screen. A confirmation says what is deleted (the account, the user code, and the kindred and shares) and that it cannot be undone. The duas and collections on the phone stay. On confirm, `useUserActions().deleteAccount` calls `deleteAccount()` in `lib/auth.ts`, then signs out and shows "Your account was deleted". If the request throws, it shows "Could not delete your account" and keeps the user signed in. `deleteAccount()` is a **placeholder** until the backend exists (the backend deletes the user, the user code, the kindred links and the shares, and revokes the Google, Facebook or Apple sign-in). Apple requires this inside the app; Google Play also asks for a web page where a user can request deletion, which goes with the privacy policy (see the To Do list)
   - **Accounts are real:** sign in, sign out, profile edits, user code reset and account deletion use Supabase Auth (`lib/auth.ts`) and the account API (`lib/api.ts`). Library sync works both ways, journal included; kindred and shares are not on the server yet. See "Sign-in" in [README.md](README.md).

2. **Islamic Calendar:**
   - Today's date in Islamic calendar
   - Gregorian date

3. **Notifications:**
   - Notification preferences (opens the preferences screen) and the Notification centre
   - Daily reminder toggle (its time is set on the preferences screen) and special reminders toggle (the special reminders row was "Monthly reminders"; the saved setting is still `monthlyReminders`)
   - Turning a reminder on asks for notification permission first (see [Smart Reminders](#smart-reminders))

4. **Appearance:**
   - Dark/Light mode toggle
   - Font size adjustment
   - Arabic text styling preferences

5. **Language & Translation:**
   - App language (the app's own text and the pre-made content: collections, articles, Names of Allah, special occasions), picked in a bottom sheet. English, French and Spanish; the text lives in `locales/` and is read with `useT()`
   - Translation language (which translation of a dua is shown), picked in a bottom sheet, with how many duas have a translation in each language

<!-- 6. **Content:**
   - Notes/Dua journal
   - Personal dua list management -->

6. **About & Support:**
   - App information (built, `app/app-info.tsx`): the name and version, what the app is for, and how it works (offline, saved on the phone, Hijri dates)
   - Help documentation (built, `app/help.tsx`): a list of questions that open to their answers. The text is in `constants/help-topics.ts`, so adding a question is one more object there
   - Contact support (built): opens an email to `SUPPORT_EMAIL` in `constants/settings-config.ts`
   - Privacy policy (not built, see the To Do list)

## Dua Features

### Adding Duas

The "+" button on the home screen opens a modal with **three methods**:

#### 1. Image Upload (OCR)
**Flow** (`components/add-dua/image-dua-step.tsx`):
- Choose between the camera (its own viewfinder) and the photo library (`expo-image-picker`; the camera asks for permission the first time, the library needs none). The picture is shrunk to 1600 px wide and saved as a JPEG before it is sent (`lib/pick-dua-image.ts`)
- A progress overlay on the picture ("Reading the text...") while the text is read, with a **Cancel**. If nothing can be read, the user can **Try again** or pick **Another picture**
- The result is a **draft** that fills in the manual form (see "Image and AI fill in the manual form" below), where the user reviews it: editable Arabic text, the translation if one was found, collections (multi-select), notes, and the Add Dua button
- The scan is `scanDuaImage` in `lib/dua-draft.ts`. Without `EXPO_PUBLIC_API_URL` it is a **placeholder** that returns a sample dua; with it, it posts the picture to the backend (OCR runs there, so the Google Vision key never ships in the app). Backend contract: `POST /api/duas/scan` (multipart: `image`, `language`) answering `{ arabicText, title?, transliteration?, translation?, source?, reference?, info?, tags? }` (`tags` is up to 5 short lowercase words)

#### 2. Manual Entry
**Form Fields:**
- **Dua title/occasion** (text input, required)
- **Arabic text input** (textarea with Arabic keyboard support, required)
- **Transliteration** (optional text input; left out of the dua when empty)
- **Translation** (multiple language options via dropdown)
- **Source** (select Quran or Hadith) and **Reference** (text input; the placeholder changes with the selected source, e.g. `11:38` for Quran, `Qudsi 234` for Hadith)
- **Tags** (required, 1 to 5): the words people search by, such as `forgiveness` or `istighfar`, so a dua titled "Dua of Yunus" is still found when someone searches for forgiveness. Type a tag and press return or type a comma to add it; tap a chip to remove it. Tags are saved lowercase (no `#`, at most 2 words and 24 characters, no duplicates). A tag over either limit shows an error and stays in the box. Saving with no tag shows an **Add a tag** message (`components/add-dua/tags-input.tsx`, checked in `useDuaForm`)
- **Collection** (required, multi-select): shows only the collections the user made. The pre-made collections are read only and are not listed, and there is no default "General". A **"+" pill** at the end opens the **New collection** dialog (`CollectionFormDialog`: a name and a collection icon, see [Collection icon picker](#collection-icon-picker)); saving it adds and ticks a new collection with the chosen icon. That collection is only *pending* until **Add Dua** succeeds: Cancel, closing the sheet, a validation error or a failed save creates nothing. Saving needs at least one ticked collection
- Save button

**Existing or New:** the form starts with a dropdown (`components/ui/dropdown.tsx`, the Tasbih-style sheet) with two options:
- **New** (the default) shows the form above: title, Arabic, transliteration, translation, tags, collection, source and reference
- **Existing** shows only a searchable list of every dua in the app (pre-made and the user's own, `components/add-dua/existing-dua-picker.tsx`), where one or more can be ticked, and the Collection field. Saving puts the ticked duas in the chosen collections (`saveExistingDuasToCollections`, which returns `{ ok: true, added }` with how many duas joined a collection they were not in yet, or `{ ok: false, reason }`). Duas already in every chosen collection are skipped: the toast counts only the ones that really joined, and when none did (`nothingNew`) an **Already in your collection** message is shown and nothing is saved. A new collection name that cannot be used (`empty` or `taken`, which the form normally blocks first) shows that name message instead, and any other failure (`invalid`) shows the generic save-failed message. Both forms share the same Collection field and state (`useCollectionChoice`), so switching keeps the collections already picked. A collection made with "+" is still only created when the duas are saved

**Duplicate check:** before a new dua is saved, its Arabic text is compared with every dua in the app, pre-made and the user's own (`findSimilarDua` in `lib/dua-duplicates.ts`). The title is not looked at. The comparison ignores diacritics, Quranic signs, tatweel, spaces and punctuation, treats the spelling variants of alef, ya, ha, waw and hamza alike, and also catches near-matches: 85% alike or more (one or two letters off), or a piece of a longer dua. If one is found, a modal shows its title, the start of its Arabic and its source, and asks whether the user would rather select it:
- **Select it** switches the form to Existing with that dua ticked, keeping the collections already picked
- **No, add it** closes the modal and adds the new dua anyway
- Tapping outside the modal closes it and adds nothing

The check is `useDuplicateDuaGuard` (`hooks/use-duplicate-dua-guard.tsx`), shared by all three ways of adding: call `checkBeforeSave(arabicText, save)` right before saving. Manual uses it now. Image and AI must call it once their Arabic text has been extracted or generated, before saving

#### 3. AI Assistant (Advanced Feature)
**Flow** (`components/add-dua/ai-dua-step.tsx`):
- A text box ("Describe the dua you are looking for"), with example chips (travelling, anxiety, parents, exams) that fill it in
- A note that the AI can make mistakes, then **Generate dua**; "Writing your dua..." shows while it works, and an error message with the option to try again if it fails
- The result is a **draft** that fills in the manual form (below), where the user reviews and saves it. To ask again, use **Back** (it returns to this screen with the text you asked for still there)
- The AI call is `generateDua` in `lib/dua-draft.ts`: a **placeholder** without `EXPO_PUBLIC_API_URL`, otherwise `POST /api/duas/generate` with `{ prompt, language }`, answering the same shape as the scan

#### Image and AI fill in the manual form
Both methods end in the **same form as Manual**, filled in like an autofill (`applyDraft` in `app/modal.tsx`), so the title, Arabic, transliteration, translation, source, reference, notes, tags, collections, validation, duplicate check and save are all the same code:
- A banner at the top says the form was filled in from a picture, or written by the AI, and to check every field
- Every filled field has an **Auto-filled** tag; the tag leaves a field as soon as the user edits it
- The saved dua gets `origin: 'image'` or `origin: 'ai'`
- **Source lock:** when the draft came with a source, the source chips and the reference are locked. Trying to change either asks **"Are you sure?"** once (the text says whether it was read from the picture or suggested by the AI); after **Yes, change it** the source and reference are the user's own and free to edit. A draft without a source is not locked
- **Back** from the filled-in form returns to the image or AI screen it came from; Back from there empties the form and returns to the list of methods
- Anything the backend sends is checked first (`parseDraft`): no Arabic means an error ("No Arabic text was found"), and a source that is not Quran or Hadith, or a reference in the wrong format, is dropped
- The form has a **Notes (optional)** field for background or context; it is saved as the dua's `info`, one paragraph per line (`plainTextToInfo`)

### Dua Properties

**Every dua includes:**

1. **Text Content:**
   - Arabic text (adjustable font size)
   - Transliteration (toggle on/off)
   - Translation in selected language(s) (toggle on/off)
   <!-- - Word-by-word tapping feature:
     - Tap any word to see popup with:
       - Individual word meaning
       - Root word in Arabic
       - Grammatical notes
       - Related vocabulary -->

2. **Metadata:**
   - Collection(s) it belongs to (can be multiple)
   - Tags (1 to 5) for search and categorization
   - Source and reference (see [Dua Data Model](#dua-data-model))

3. **Interactive Elements:**
   - **Tasbih Counter:**
     - Customizable by user
     - Some duas (morning/evening adhkar) have preset, fixed counters (+/- doesn't show)
     - Others have preset counters that can be adjusted by user (saved & updatable)
   - **Save to collection (+):** Opens the [Save to collection sheet](#save-to-collection-sheet) (it replaced the audio button; audio comes back with recitations)
   - **Share Icon:** Opens the [share sheet](#share-features): send the dua to your kindred, or share its card to any app, or save it as an image
   - **Bookmark Icon:** Save to favorites
   - **Collections:** the + is drawn in the accent color when the dua is in one of the user's collections
   - **Copy Icon:** Copies the dua as text (title, Arabic, transliteration, translation in the chosen language, source and the app's name) and shows a "Text copied" toast (`useCopyDua`)
   - **Insight box:** under the translation, shows the dua's `info` (rich text) with a thin accent line on the left (`DuaInsight`). A dua with no `info` has no box. There is no "View Dua Virtue" button or virtue dialog any more

4. **User Actions (for created duas only):**
   - Edit button
   - Delete button
   - These only appear for duas the user created

### Dua Data Model

```typescript
export type DuaSource = 'quran' | 'hadith'
export type DuaOrigin = 'builtin' | 'manual' | 'ai' | 'image' | 'shared'

export interface Dua {
  id: string
  title: string
  arabicText: string
  transliteration?: string
  translations: Record<string, string> // keyed by language code
  collection: string[]
  source?: DuaSource
  reference?: string // '21:87' or '11:39-42'
  info?: string // HTML from the rich editor
  tags?: string[] // 1 to 5 lowercase words people search by, e.g. ['forgiveness', 'istighfar']
  origin: DuaOrigin
  sharedBy?: string | null // id of the user who shared it; missing when the user made it
  isFavorite: boolean
  iconPath?: string
  repeat?: number // how many times the dua is recited; the Dua screen counts down from it
  audioUrl?: string // reserved for audio recitations (nothing plays it yet)
  updatedAt?: string // when the user last changed it (ISO 8601, UTC); set by the reducers, missing on built-in duas
}
```

- **Source and reference:** `source` is a fixed option (Quran, Hadith) and `reference` is the detail within it. Both are optional, so duas without a known source (manual or AI-generated) don't need them. Quran references can be a single verse (`21:87`) or a range (`11:39-42`), validated with `/^\d{1,3}:\d{1,3}(-\d{1,3})?$/` plus a check that the surah number is 114 or less. The reference input placeholder changes with the selected source (`11:38` for Quran, `Qudsi 234` for Hadith). Lists show them as a source line, e.g. `Al-Baqarah · 2:201` (`formatSourceLine` in `lib/dua-utils.ts`). The surah name and the hadith name used by the filter and search come from the reference too (`getSurahName`, `getHadithName`). Built-in references were checked against sunnah.com (hadith) and the Quran text; a built-in dua with no `source` is one whose reference has not been verified yet, not one that has none
- **Translations:** stored per language code. The user picks a language in Settings and the app shows `translations[language]`, falling back to `translations.en` if that language is missing.
- **Transliteration:** optional per dua, and shown or hidden with a `showTransliteration` toggle in Settings.
- **Collection:** an array, since a dua can belong to several collections. Each id is a collection id (see `constants/collections.ts`). It names the *pre-made* collections a built-in dua is in. A dua the user adds keeps `collection` empty: the collections it is in are the user's collections that list it in their `duaIds` (`getCollectionIdsOfDua` in `lib/collection-utils.ts` gives both kinds together).
- **Repeat:** `repeat` is how many times the dua is recited (the counter on the Dua screen counts down from it and moves to the next dua at 0), for example 33 for SubhanAllah after prayer. Every dua in `dua.json` has one. A dua without it, such as one the user added, counts once (`DEFAULT_DUA_REPEAT` in `constants/dua-config.ts`).
- **Info:** rich text (bold, bullet points, titles) about the dua, stored as HTML. It must be sanitized before rendering.
- **Tags:** 1 to 5 short lowercase tags of up to 2 words each, where `-` and `_` count as spaces (`MAX_DUA_TAG_WORDS`, `MIN_DUA_TAGS`, `MAX_DUA_TAGS` and `MAX_DUA_TAG_LENGTH` in `constants/dua-config.ts`) that describe what a dua is for, so search can find it by meaning when the title does not say it. Every dua in `dua.json` has them. The form requires at least one, and the type keeps `tags` optional only because duas saved before tags existed have none (such a dua is found by its other text, and asks for a tag the next time it is edited). `addTags`, `cleanTag` and `parseTags` in `lib/dua-utils.ts` clean what is typed or what the backend sends, and `duaSearchFields` includes the tags, so every dua search (collections, Favorites, Tasbih picker, the existing-dua picker) matches them. Tags are separate from `collection`: a collection is where a dua is kept, a tag is what it is for
- **Origin:** where the dua came from: `builtin` (ships with the app), `manual` (typed by the user), `ai`, `image` (scanned), or `shared` (from another user: the copy also has `sharedBy`, the sender's user id, which is missing on duas the user made). This replaces `isUserCreated`; edit and delete actions apply to anything other than `builtin`.
- **Pre-made duas are read only:** a dua that ships with the app (its id is in `dua.json`, see `isBuiltInDuaId` in `redux/reducers/duasSlice.ts`) can be favorited and put in the user's collections, but never edited or deleted. This is enforced in the data layer: `updateDua` and `removeDua` ignore it (and the collections slice leaves its collections alone), so it holds whichever screen sends the action. The Edit collection sheet offers **Edit a dua** (it only lists duas the user added) and **Permanently remove** (it only counts the ones the user added); any other edit or delete button must also be hidden for pre-made duas (`isBuiltin` in `lib/dua-utils.ts`).
- **Favorites:** `isFavorite` on each dua in memory, so screens just read `dua.isFavorite`. It is not part of `dua.json`: built-in duas load with `isFavorite: false`, and the saved list of favorite ids (`favoriteIds`, see Data source) is applied on top when the app starts.
- **Sync fields:** duas and the user's collections carry `updatedAt`, set by the reducers on every change (never by a screen). Deleted duas and collections are not kept in the lists: each slice has a `deleted` list of `{ id, deletedAt }` tombstones, saved with the duas (`duas:v2`) and under `collection-deleted:v1`. The favorites list has one `favoritesUpdatedAt`. When sync exists the conflict rule is last write wins (`winner` in `lib/sync-meta.ts`). The rules are in [DATA.md](DATA.md#sync).
- **Data folder:** `data/data.json` is the entry point. It lists which file holds each resource and the sample user (`currentUserId`; the app does not sign this user in at launch, it starts as a guest). JSON files cannot import each other, so `data/index.ts` does the loading and exports `data` and `currentUserId`; `data/types.ts` has the types. Each resource is a table on the future backend, and all of it uses generated values (example.com emails, UUID ids), so replacing `data/index.ts` with API calls should not touch the screens. Every field, whether it is required or optional, and the rules for user codes, sharing and duplicate checks are in [`data/README.md`](data/README.md). In short:
  - `dua.json` and `collection.json` are the built-in duas and the home-grid collections (`COLLECTION_DEFS` reads from `collection.json`). A dua or collection that was shared to the user has an optional `sharedBy` (the sender's user id).
  - `user.json` has the people who signed in with Google, Facebook or Apple, each with a `userCode` (like `BG-7K3M9A`) that others type to find them.
  - `user_favorites.json`, `kindred.json` and `shares.json` hold favorites, kindred (with `family`, `friends`, `mosque` and `classmates` groups) and shares. A share stays `pending` until the recipient accepts, and then the item is copied into their library.
  - Duas and collections are read by the app, and so are `kindred.json`, `shares.json` and `user.json` (the share sheet reads them through the `kindred` slice, saved on the device as `kindred:v1`). The rest is ready-made data for the login and favorites work; favorites still live in `duas:v2` on the device until then.
- **Settings:** `settingsSlice` holds `translationLanguage` (default `'en'`, called `language` in older saves, which are converted), `appLanguage` (default `'en'`), `arabicFont` and `showTransliteration`.
- **App language:** all app text goes through `t('key')` (`hooks/use-t.ts`, texts in `locales/en.ts`; `{name}` placeholders, or a function for plurals; a language builds its `plural` helper with `makePlural` from `locales/plural.ts`, passing the counts that take the singular: 0 and 1 in French, only 1 in Spanish). A text a language does not have falls back to English. To add a language: create `locales/<code>.ts` with the same keys, register it in `locales/index.ts`, and add its code to `APP_LANGUAGE_CODES` in `constants/languages.ts` (it then appears in the App language sheet). Its pre-made content is added separately, see "Content in the app language" below. Right-to-left layout is not set up yet. Quran/Hadith source names are still English.
- **Content in the app language:** the data files (`data/*.json`) are the English text. Other languages only list the fields they translate, by item id, in `locales/content/<code>/` (`collection.json`, `dua.json` for the title and info of pre-made duas, `explore_articles.json`, `names_of_allah.json`, `special.json` for the nested `explore`, `collection` and `countdown` texts, `explore_topics.json`). `lib/localize.ts` merges them over the English item field by field (a field that is missing stays English), `lib/localized-data.ts` builds each language once, and the screens read it through `useLocalizedData()` (collections, articles, Names of Allah, special occasions), `useLocalizedDuas()` and `selectFavoriteDuas` (duas, for showing them; save and compare with `state.duas.items`), `useExploreContent()` (Explore topics and articles) and `useAppLanguage()`. The functions behind them take an optional `language` that defaults to English. Ids, dates, icons and `duaIds` are never translated, so shares, kindred and favorites work in every language. The app language decides this content; the translation language only decides the translation line of a dua. Duas the user added or received, and the user's own collection names, notes and tags, are never translated. To add a language: create `locales/content/<code>/index.ts` (copy `fr` or `es`), register it in `locales/content/index.ts`, and run `npm run check:translations` to see what is still missing.
- **Translation language of a dua:** a dua is saved with `translations[language]` of the language chosen in Settings, and editing changes only that language. A dua with none in the chosen language shows English, then whichever language it has (`getShownTranslation` in `lib/dua-utils.ts`), and a small language tag (`components/ui/translation-language-badge.tsx`, e.g. FR) is shown on the Dua screen and the shared-dua preview. In the edit form, the text in the other language is the hint of the Translation field.
- **Shared building blocks:** making and editing a collection is one dialog, `CollectionFormDialog` (name and icon, with the empty and duplicate checks). The add-dua form, the Save to collection sheet and the accept-a-dua sheet open it for a new collection through one hook, `useNewCollectionDialog` (open/close and the new collection's id, name and icon), and Edit collection opens it for an existing one. The icon grid is `components/ui/collection-icon-picker.tsx`. The pickers for App language, Translation language and Arabic text style all use `components/settings/option-sheet.tsx` (on `components/ui/bottom-sheet.tsx`). The buttons of the collection dialogs and the select bar (Delete, Remove, Save, Keep) are `components/ui/pill-button.tsx`, and the delete and remove dialogs share `components/collection-edit/destructive-dialog.tsx`. The Tasbih "Choose a dua" picker is built from reusable parts: `components/ui/picker-sheet.tsx` (the bottom sheet with title, close button and optional search), `components/ui/pick-row.tsx` (a choice with a tick) and, on top of those, `components/ui/dropdown.tsx` (a field that opens a short list of options, used for Existing / New in the add-dua form). The add-dua form's own parts are in `components/add-dua/` (`FormField` and `FormInput`, `CollectionField`, the existing-dua list and the duplicate modal), with the state in `useCollectionChoice` and the colors in `useAddDuaColors`.

**Screen sizes and Android specifics.** The app is designed for a normal phone; two small systems adapt it, and Android's quirks are handled in one place each:
- **Size classes** (`lib/responsive.ts`, `useResponsive`): `xs` under 370 wide (small phones, 360 Androids, iPhone SE), `sm` 370-419 (most phones), `md` 420-599, `lg` 600+ (tablets). The numbers live in `lib/responsive.ts`: `TEXT_SCALE` (xs 0.9, lg 1.12) and `SIDE_MARGIN` (xs 20, the rest 30). The Names theme chips and the featured banner's dua title are smaller on `xs` and `sm` (`isCompact` from `useResponsive`, so the rule is in one place). The avatar color swatches on the profile screen always stay on one line: they share the row's width and shrink on narrow screens (`components/profile/color-swatches.tsx`, up to 34 wide). Use `useResponsive()` (`breakpoint`, `isXs`, `isCompact`, `sideMargin`...) when a layout has to change, e.g. Home says "Collection" instead of "Dua Collection" on `xs`; never test `width` by hand.
- **Text:** `setUpTextScaling` (`lib/font-scale.ts`, called in the root layout) wraps `Text` and `TextInput` so every font size and line height is multiplied by the class's text scale, wherever it was set (`text-[14px]` classes and style objects alike), and on Android the phone's font-size setting cannot make text bigger than `ANDROID_MAX_FONT_SCALE` (1). So a screen needs no per-size font classes. The app's own Arabic and translation size settings still apply on top.
- **Insets:** every screen uses `useScreenInsets` (`hooks/use-screen-insets.ts`) instead of `useSafeAreaInsets`. Only the Android top differs (never less than the status bar plus `ANDROID_TOP_EXTRA`). The bottom is always the phone's real inset: do not add a fallback or a trim, it made bars float too high until the real value arrived.
- **Tab bar:** `TAB_BAR` (`constants/ui.ts`) holds its height and top space per platform (Android's is a little taller: its labels need more room, or they spill under the navigation buttons) and its bottom padding is explicit so the labels clear the system buttons. The labels are a smaller font on `xs` (`TAB_LABEL_SIZE`) so "Favorites" is not cut. All five icons are meant to look the same size: `TAB_ICON_SIZE` gives the box each is drawn in. The Tasbih and Settings icons have a `viewBox` cut to their glyph (the beads are airy, so they fill more of it), the Explore magnifier and the heart fill almost their whole box, so they are drawn smaller.
- **Shadows:** use `boxShadow` (e.g. `'0px 2px 8px rgba(0,0,0,0.1)'`), the same on both platforms. Android's `elevation` is not used: it drew late (the collection cards only got their shadow after a screen change).
- **Sheets and the keyboard:** `BottomSheet` measures the Modal it is in. When Android has already shrunk the Modal for the keyboard the sheet is not lifted again, which used to throw it off the top of the screen (the kindred search).
- **Add dua sheet:** each step's height (`SHEET_STEPS` in `app/modal.tsx`) is a share of the screen but never less than the step needs, and never more than the screen under the status bar, so the choices and the form are not cut off on short screens. The form (New and Existing) is at least 90% of the screen tall (`FORM_SHEET_FRACTION`).
- **Buttons:** the label of every button is `ButtonLabel` (one line that shrinks to 75% before it is cut). `GoldButton` / `DialogButtons` take `loading` / `confirmLoading`: a spinner replaces the label while a job runs (the PDF export).
- **Notification bell:** a plain bell with a red badge on its corner (a ring in the screen's colour, "9+" from ten); the number is centred by hand.
- **Sounds:** the tasbih tap and target sounds are short synthesized sounds in `assets/sounds/` (a soft wooden tick and a two-note chime).

- **Data source:** duas load from `data/dua.json` (36 duas: 15 general duas, 19 dhikr in the Dhikr collection and 2 Eid duas that are in no collection of their own). The built-in duas are always read from `dua.json`, so adding or editing them needs no cache reset. The copy saved on the device (`duas:v2` in AsyncStorage, `lib/duas-storage.ts`) is `{ favoriteIds, userDuas }`: the ids of every favorite dua, and the duas the user added (without `isFavorite`). A dua is treated as built-in when its id is in `dua.json`, whatever its `origin` says, so it is never saved twice. Saved data for a built-in id is ignored, so the built-in text always wins. `duas:v1` (the whole array) is converted once on the first launch after the update and then removed.

### Collection Properties

**Every collection includes:**

1. **Visual Elements:**
   - Collection name
   - Cover image/icon
   - Tiny number badge (shows dua count)

2. **Content:**
   - List/grid of duas within collection
   - Preview cards for each dua

3. **Organization Options:**
   - **Sort options:**
     - Date added
     - Alphabetical
     - Custom order (drag and drop)
   - Grid/List view toggle

4. **Actions:**
   - Share entire collection (generates shareable format)
   - Print entire collection
   - Edit collection cover (for user-created collections). Renaming is in the Edit collection sheet
   - <!-- Delete collection (for user-created collections): done, in the Edit collection sheet -->

## Design System and Conventions

### Theming

- Dark mode is the default. The user's choice is saved on the device and restored on launch
- The theme is switched from the Appearance menu (the filter icon in the header) on the Home, Explore, Tasbih, Collection and Bookmark screens
- Shared palette: `tailwind.config.js` (for class names), mirrored in `constants/theme-colors.ts` (for SVG props, icons and `rgba()` values; `withAlpha(hex, opacity)` adds transparency to a palette color). Keep the two in sync
- Screen-specific colors for both modes, next to the palette: `constants/explore-theme.ts`, `constants/tasbih-theme.ts` and `constants/dua-list-theme.ts`. They reuse the shared palette and only spell out values sampled from that screen's design
- Components read the current mode with `useColorScheme()` (or a small hook such as `useTasbihColors()` and `useDuaListColors()`), so each screen only needs its light and dark values defined once
- Screens with a header band (Explore, Tasbih, Collection, Bookmark) use `ScreenHeader`: a title, an optional subtitle, an optional left slot (e.g. a back arrow) and a right slot (the Appearance menu by default). The menu is `AppearanceMenuButton`; it can show extra sections above Appearance (`extraSections`, used for the Surah and Hadith filters) and a gold dot when a filter is on (`active`). A menu section can have labelled `groups` and a `maxHeight`; past it, that section scrolls on its own (`FilterMenuSection` in `lib/types.d.ts`, drawn by `components/ui/filter-menu.tsx`). Menus too tall for the screen scroll as a whole

### Icon Library

All collection icons live in one library, because the same icons are reused in several places: collection covers, the Explore topics, and the collection icon picker.

- **Source SVGs:** `assets/icons/collection/`. File names describe what the icon shows (lowercase, hyphens, no "icon" suffix): `book`, `sun`, `moon`, `lamp`, `journal`, `hands`, `chat-sparkle`, `star-pillars`, `open-book`, `moon-sparkle`, `crescent-cup`, `cupping-cup`, `heart-check`, `checklist`, `family`, `ram`, `eye-closed`, `clean-heart`, `sujood`, `muhammad`, `cloth`, `tasbih`, `kaaba`, `mosque`, `mat`, `month`, `dates`, `arabic-six`
- **Rendering:** `components/icons/collection-icons/` (TSX). The SVGs are drawn as `react-native-svg` components so the color and size follow the theme, which a plain `.svg` file cannot do
- **Rule:** the SVG is the source of truth and the TSX is generated from it. To add an icon, drop the `.svg` into `assets/icons/collection/`, add it to `scripts/generate-line-icons.js`, then run `node scripts/generate-line-icons.js` (this rebuilds `line-icons.tsx`). The first six icons (`book`, `sun`, `moon`, `lamp`, `journal`, `hands`) are drawn directly in `collection-icons/index.tsx`
- **Line thickness:** every icon has the same line thickness, `ICON_WEIGHT` (6% of its longest side, set in the generator). An icon that is already drawn with that thickness is listed by name. Any other is listed as `{ name }`, and the generator rescales its strokes to `ICON_WEIGHT`. An SVG drawn as filled shapes (the outline is part of the shape, e.g. `clean-heart`, `tasbih`) also needs `ink`, the thickness of its lines in SVG units, so the generator can add the missing thickness as an outline; `weight` lowers the thickness for an icon with tiny details (`kaaba`). White background shapes in the SVG are ignored. Added icons are drawn at 30 px where no size is given (the Explore cards), whatever size their SVG was drawn at (`ADDED_ICON_NATIVE_SIZE` in the generator)
- **Picker:** `COLLECTION_ICON_KEYS` lists every selectable icon, in order (the custom ones, then the placeholders), for the "choose an icon" grid. Icons made for one occasion are left out (`OCCASION_ONLY_ICON_KEYS` in `collection-icons/index.tsx`): `arabic-six` (٦, the Explore icon of the 6 Days of Shawwal, drawn from the outline of DejaVu Sans Bold's glyph) is drawn like the others but is not offered to users, so the grid stays at 50
- **Placeholders:** the icons that are not drawn yet are outline stand-ins from `@expo/vector-icons` (mostly Ionicons `-outline`), listed in `components/icons/collection-icons/placeholder-icons.ts`. Their line thickness is fixed by the icon font, so it only roughly matches the custom icons. The picker is 5 x 10 = 50 icons: 27 custom + 23 placeholders. To swap one for a custom icon, add the SVG under the same key and delete that key from `PLACEHOLDER_ICONS`; collections that already use the key pick up the new artwork. Each new custom icon with a new name should take one placeholder out, to keep the grid at 50

**Collection icon picker.** `CollectionIconPicker` (`components/ui/collection-icon-picker.tsx`) is an accordion row inside `CollectionFormDialog`: the label "Collection icon", the chosen icon and a chevron at the far end. Tapping the row opens the 5-column grid and turns the chevron up; tapping again closes it. The chosen icon has a border and a tick. It is saved as `iconKey` on the collection (a new collection starts with `NEW_COLLECTION_ICON_KEY`).
- Tab bar and other app icons stay in `components/icons/`

### Search

Every search box in the app uses the same code, so they all behave the same way.

- **Matching** (`lib/search.ts`): `normalizeForSearch` lowercases the text and, for Arabic, removes the diacritics, Quranic signs and tatweel and treats every alef the same, so "سبحان" finds "سُبْحَانَ". It also ignores apostrophes and treats hyphens as spaces, so "ali imran" finds "Ali 'Imran" and "al baqarah" finds "Al-Baqarah". `matchesSearch(query, fields)` splits the query into words and is true when every word is found in some field (not necessarily the same one, so "yunus forgiveness" finds a dua whose title has one and whose tags have the other), and an empty query matches everything
- **Hook** (`hooks/use-search.ts`): `useSearch(items, getFields)` keeps the query and returns `{ query, setQuery, results, isSearching }`. `getFields` says which text of an item is searchable. Define it outside the component so the results aren't recomputed on every render
- **Dua fields:** `duaSearchFields` in `lib/dua-utils.ts` gives the title, transliteration, Arabic and every translation of a dua. `duaSourceSearchFields` adds the surah name and the hadith name on top of that
- **Input:** `SearchField` (`components/ui/search-field.tsx`) is the rounded search bar with the clear button
- **Used by:** the Tasbih "Choose a dua" picker (it shows the 10 preset duas while the box is empty, and uses `duaSearchFields`, so it does not search surah or hadith names), the Collection and Bookmark screens (`duaSourceSearchFields`), and the Explore topics (`[topic.label]`)
- **Filter by surah or hadith** (Collection and Bookmark screens): `useSourceFilter(duas)` in `hooks/use-source-filter.ts` returns the filtered duas and one menu section: "Filter" with Surah and Hadith groups when there are both, or just "Surah" or "Hadith" when there is only one (none when there is neither). It is capped by `FILTER_MAX_HEIGHT`, so it scrolls on its own. The helpers behind it are in `lib/dua-utils.ts`: `getSurahName`, `getHadithName`, `getDuaSource` (the one place that says whether a dua is from a surah or a hadith collection), `sourceKey`, `compareSources` (surahs in Quran order, then hadith A-Z), `listSourceNames` and `matchesSourceFilter`. The Search screen's **Source** filter uses the same helpers, so both screens group, match and order sources the same way. The filter runs first, then the search runs on what is left
- **Search all duas** (Home > filter icon > Search all duas): the [Search Screen](#search-screen) adds dropdown filters (collection, tag, source, origin) in front of the same `useSearch`, using `duaSourceSearchFields` plus the dua's notes and collection names. The filter logic is `lib/dua-search.ts` and `useDuaSearchFilters`
- **To add search to a new list:** call `useSearch(items, getFields)`, render a `SearchField` bound to `query` and `setQuery`, and show `results`

### PDF Export

**What the user sees:** on a collection (pre-made or their own), the header menu has an **Export** section under Appearance with **Export as PDF**. It opens a dialog with these switches (all on by default, except that **Transliteration** starts from the Settings switch):

| Switch | Effect |
| --- | --- |
| Cover page | A first page in the style of the splash screen: the beads logo, **My Dua Collection** (Berkshire Swash), the collection name (Nunito Sans) and the number of duas ("5 Duas") |
| Translation | The translation in the language chosen in Settings (English when a dua has none in that language) |
| Transliteration | The transliteration line |
| Source & reference | e.g. `Al-Anbiya · 21:87` or `Hadith · Qudsi 234` |
| One dua per page | On: every dua starts a page (like the Salah Resources PDF). Off: short duas share a page; a dua is never cut in two if it fits on one page |
| Times to recite | "Recite 3 times", next to the source, for duas recited more than once |
| Notes & background | The dua's note (`info`) in a tinted box |

The dialog scrolls on small screens: a fade with a small arrow at its bottom shows that there are more switches below (this is built into `DialogModal`, so every dialog has it). The Arabic text is always included, in the **Arabic font chosen in Settings**. **Export PDF** makes the file, closes the dialog, and opens the share sheet (save to Files, send, print). The file is named after the collection, in lowercase with hyphens (`quranic-duas.pdf`). 

**Export PDF** saves the file on the device (Android and iOS): the dialog closes, the system folder picker opens, and the PDF is written into the folder the user chooses (`savePdfToDevice`), with a toast. Android uses the Storage Access Framework (`StorageAccessFramework`, which can write into Downloads); iOS uses `Directory.pickDirectoryAsync` and copies the file in, replacing one of the same name. The dialog closes first because iOS cannot show two native screens at once. There is no share sheet for the PDF.

**On web** the browser's print dialog opens with the PDF pages (a hidden frame, so the app itself is not printed); choose **Save as PDF** there. The page title is the suggested file name. (`expo-print`'s own web support just prints the current page, so the app prints the frame itself.)

**Look of the PDF:** A4, white pages. Each dua has its number (gold) and its title in **Berkshire Swash in deep teal** (`#013241`), with a short gold rule under them, then the Arabic, the transliteration (bold italic), the translation, the source line (grey) and the notes box. Every page has the beads logo and **My Dua Collection** (Berkshire Swash) at the bottom left and the page number at the bottom right. A dua longer than a page continues on the next page under a short "continued" heading.

**How it works (no backend):** the PDF is made on the device.
1. `lib/pdf/pdf-fonts.ts` reads the font files as base64 (the web view that prints knows nothing about the app's fonts, so they are written into the HTML as `@font-face`). An asset's `localUri` can name a file that is gone (common in Expo Go), so it tries the local file, then downloads the asset into the cache, then fetches its URL.
2. `lib/pdf/collection-pdf-html.ts` builds one HTML document. `lib/pdf/pdf-layout.ts` places the duas on pages: it estimates how tall each piece of text is (on the tall side, so a page never overflows into its footer) and splits long text between pages.
3. `expo-print` turns the HTML into a PDF file, `lib/pdf/export-collection-pdf.ts` renames it after the collection, and then it is written to the chosen folder (`savePdfToDevice`).

Files: `components/export/export-collection-modal.tsx` (the dialog), `lib/pdf/` (everything above, plus `pdf-config.ts` for the options, colors and page size, and `cover-art.ts`), `constants/prayer-beads-path.ts` (the logo outline, shared with the `PrayerBeadsLogo` component). `cover-art.ts` is generated from `assets/images/splash-background.svg` by `node scripts/generate-pdf-cover-art.js`; run it again if the splash artwork changes.

**Good to know:**
- Arabic needs a real text engine, so the PDF is made from HTML (the phone's own web view shapes the Arabic). A library that draws text itself (`pdf-lib`) would show disconnected letters.
- expo-print lays the page out at 72 px per inch on iOS and 96 on Android, so every length in the PDF is `n` units times `--u`, set per platform in `lib/pdf/pdf-config.ts` (`PDF_UNIT_IOS`, `PDF_UNIT_ANDROID`). If a platform shows the content too small or too large on the page, change that one number.
- It works in Expo Go, in development builds and on web (see above).
- To change what the PDF looks like, edit `buildStyles` in `lib/pdf/collection-pdf-html.ts`. To add a switch: add it to `PdfExportOptions` and `DEFAULT_PDF_OPTIONS` (`pdf-config.ts`), the text keys in `locales/en.ts`, the `OPTION_ROWS` list in the dialog, and use it in `buildDuaUnit`.

### Crash Screen

A screen that crashes while drawing shows a fallback (`components/ui/error-fallback.tsx`, exported as the `ErrorBoundary` of `app/_layout.tsx`) instead of a blank screen: "Something went wrong", **Try again** (draws the screen again) and **Contact support** (emails `SUPPORT_EMAIL`). It sits outside the app's providers, so it uses plain text and the phone's light or dark setting. In development it also shows the error message. It does not catch errors inside button handlers or requests. To check it, make a screen throw while it draws (for example `throw new Error('test')` at the top of a screen component), look at the fallback, then remove the line.

### Project Structure and Naming

- File names are lowercase with hyphens (`explore-card.tsx`, `theme-colors.ts`). Redux reducer files stay camelCase (`duasSlice.ts`). Route files in `app/` follow Expo Router
- `components/ui/` holds reusable UI, `components/icons/` holds icons, `constants/` holds static data and theme values, `lib/` holds helpers and storage, `hooks/` holds hooks, `data/` holds the app's data (`data.json` is the entry point; see Data folder)
- Components used by one feature live in a folder named after it: `components/tasbih/`, `components/share/` (the share sheet and the share card), `components/notifications/` (the permission sheet, time picker, bell and rows) and `lib/reminders/` (what is scheduled and when) and `components/dua-list/` (shared by the Collection and Bookmark screens) and `components/search/` (the Search and Search collections screens, the filter chips and the multi-select sheet)
- Screens stay thin: shared pieces (cards, filter menu, tab selector, backgrounds, lists) are separate components

## Key Features

### Collections System

**Multi-Collection Assignment:**
- Like Instagram saves - a dua can belong to multiple collections
- Select multiple collections when adding a dua
- View all collections a dua belongs to from dua detail screen (the Bookmark list already shows them as pills)

**Collection Types:**
1. **Pre-made Collections:**
   - Quranic Duas (nested by Surah):
      - Organized by chapter with Surah name, number, and dua count
      - Toggle between: all chapters at once (expanded) or filtered by specific Surah
      - Structure: Quranic Duas → Surah Al-Baqarah (5 duas) → Individual duas
   - Morning Adhkar
   - Evening Adhkar
   - Ramadan Duas
   - Travel Duas
   - Sleep & Waking
   - Food & Drink
   - Protection & Healing
   - And more...

2. **Priority Collection:**
   - Appears at top-left during special occasions (built, see [Special Occasions](#special-occasions))
   - Marked with a pin icon and a gold border
   - Curated for Ramadan, Dhul Hijjah, etc. in `data/special.json`
   - Cannot be moved from top-left position

3. **User-Created Collections:**
   - Custom names and covers
   - Fully editable and deletable
   - Reorganizable (except priority collection)

**Collection Management:**
- **Email requirement:** Users must provide email once to create collections (enables backend saving). Perhaps prompt the user only once when they want to create their first collection
- **Local caching:** All duas cached locally for offline access
- **Cloud sync:** User-created collections synced to backend

### AI Assistant

**Location:** not on the Explore screen for now. The Ask DuaAI chat was removed and its tile is now the Dua journal; a future assistant starts from scratch

**Chat Interface (idea for later):**
- Conversation history saved
- "Ask anything here" prominent CTA

**Suggested Prompts:**
- "Find a dua for traveling"
- "Teach me about morning adhkar"
- "What dua should I recite when anxious?"
- "Explain the benefits of Ayatul Kursi"

**AI Capabilities:**
- Dua recommendations based on situation
- Explanation of Islamic concepts
- How-to guides (proper wudu, prayer positions, etc.)
- Custom dua generation for specific needs
- Quiz mode for memorization
- Habit suggestions

**AI-Generated Dua Result Screen:**
- Shows AI-suggested dua
- Option to save to collection (multi-select)
- Sources/references provided
- "Refine suggestion" button

### Special Occasions

**Built:** Ramadan, Laylatul Qadr, Eid el-Fitr, Dhul Hijjah, the Day of Arafah, Eid el-Kabir (Eid al-Adha), the six days of Shawwal and Ashura change things for the days they are on, and nothing at all on any other day.

| Where | What changes |
|---|---|
| Explore | One block in the middle cell, with a gold border and a label (see Explore Screen). With two occasions on at once its title has both names ("Dhul Hijjah & Arafah") |
| Home | One occasion's collection (if it has one) is pinned first (gold border, pin icon, cannot be moved) and the featured dua banner shows the occasion's icon instead of the mosque |
| App open and notifications | A countdown pop-up (Ramadan, Dhul Hijjah) and a celebration pop-up on the day itself (Ramadan, Dhul Hijjah, Arafah, Eid), see below |

**When each one is on** (Hijri dates, adjusted in Settings): the seasons and the single days with no overlap show from **2 days before** their first day (`leadDays` is 2). Laylatul Qadr, Arafah and the two Eids sit inside or right after a season, so they show only on their own days (`leadDays` is 0). That way never more than two occasions are on at once (checked for the next four years), and on 8 Dhul Hijjah the block says "Dhul Hijjah" only. The countdown days (100 days before Ramadan, 3 days before Dhul Hijjah...) are only the pop-up and the notification: the block and the collection wait until 2 days before.

| Occasion | Its days | Collection |
|---|---|---|
| Ramadan | all of Ramadan | Yes |
| Laylatul Qadr | the last 10 days of Ramadan (21 to 30) | Yes |
| Eid el-Fitr | 1 to 3 Shawwal | Yes (3 days) |
| Dhul Hijjah | 1 to 10 Dhul Hijjah | Yes |
| Day of Arafah | 9 Dhul Hijjah | Yes |
| Eid el-Kabir | 10 to 12 Dhul Hijjah | Yes (3 days) |
| 6 Days of Shawwal | 4 to 30 Shawwal (`leadDays` 0; it starts after the 3 days of Eid el-Fitr so the two never overlap) | Yes: the same duas and `moon-sparkle` icon as Ramadan. Its Explore icon is `arabic-six`, the Arabic numeral ٦ |
| Ashura | 9 and 10 Muharram | No (a fast, no dua of its own) |

**Overlaps:** at most two occasions are on at once (Dhul Hijjah with Arafah or with Eid el-Kabir, Ramadan with Laylatul Qadr). Explore has **one** block, so with two on its title joins both names, the season first (`special.json` lists the season before its day) and its icon is the first one's: on 9 Dhul Hijjah "Dhul Hijjah & Arafah", on 10 Dhul Hijjah "Dhul Hijjah & Eid el-Kabir", from 21 Ramadan "Ramadan & Laylatul Qadr". It opens the articles of both occasions (the same topic is listed once). Home pins one collection: **the one of the occasion that starts latest** of the two (Arafah over Dhul Hijjah, Eid el-Kabir over Dhul Hijjah, Laylatul Qadr over Ramadan). If that occasion has no collection, the other one's is used.

**One file defines an occasion:** `data/special.json` (`SpecialOccasion` in `data/types.ts`, described in `DATA.md`). Adding another occasion is one more object in that file, with no code change.

**How it works:**
- `lib/special-occasions.ts` is pure: `getActiveOccasions` says which occasions are on, `arrangeExploreTopics` puts the block in the grid (`specialBlock` in `constants/explore-topics.ts` builds it, with both names when two are on), `getDuePopup` says which pop-up to show today and `getPopupForReminder` which one a tapped notification opens.
- `useSpecialOccasions` (`hooks/use-special-occasions.ts`) gives Explore the arranged topics and Home the collections to pin and the banner icon. It updates at midnight.
- Special collections are not in `collection.json`, so they never show in the collection pickers. They open like any other collection (`getDuasInCollection`, `getCollectionName` and `useCollections().find` know them). They cannot be edited, because only collections the user made can.
- The Explore block opens like any topic (`getExploreTopic` knows the special blocks). Until an occasion has its own articles it opens the articles of the topic named in `articlesTopic`.
- The two Eid duas (`eid-greeting`, `eid-takbir`) are built-in duas in no collection: they show in the Eid collections and in search.

**Pop-ups** (`app/occasion-popup.tsx`, one transparent modal made of `OccasionPopupCard`; a countdown and a celebration are the same card with different texts):
- **Countdown:** "Ramadan is near, **7** days until Ramadan", a line of text, "Your Ramadan collection is ready." (only once the collection is there, 2 days before), **Explore Related Topics** (goes to Explore) and **Not now**. It shows on the countdown days of the Ramadan (100, 50, 30, 7, 1) and Dhul Hijjah (3, 2, 1) reminders in `lib/reminders/targets.ts`: that list is the only one, so changing a notification day changes the pop-up day.
- **Celebration, on the day itself:** the same card without the number, saying what that day's notification says ("Ramadan Mubarak!", "Eid Mubarak!", Dhul Hijjah, Arafah), with **Explore Related Topics** and **Close**. An occasion gets one with `celebration` in `special.json` (Ramadan, Dhul Hijjah, Arafah, both Eids today).
- **App open:** `useOccasionPopupPrompt` (mounted in `app/_layout.tsx`) opens the pop-up when the app opens on such a day, whether or not notifications are on. `settings.lastPopup` (saved with the settings) remembers the last one shown, so each shows once. It stays quiet when a notification opened the app.
- **Notification tap:** `useNotificationRouting` opens the pop-up for a countdown or day-of notification of these occasions (the notification carries its `occasion`). A countdown shows the days left today, which differs from the notification's text when the tap comes late. The other notifications still open their dua or the notification centre.

**Notifications:** the special reminders are local notifications, scheduled when the **Special reminders** toggle is on (on by default, like the daily reminder) and the phone allows notifications: Ramadan 100, 50, 30, 7 and 1 day before and on the day, Dhul Hijjah and Arafah 3, 2 and 1 days before, the Eids 3 days before, and so on (see Smart Reminders).

**Starter data to review:** the dua lists of the special collections, the two Eid duas and the articles the blocks open are placeholders picked from what the app already has (for example Ramadan: forgiveness duas, Dhul Hijjah: takbir, tahlil and tahmid). Check the Arabic and wording of the Eid duas, and replace the rest in `special.json` when the real ones are ready. The Mawlid and Isra and Mi'raj dates are not settled among scholars, so their blocks show on the commonly marked day only.

### Smart Reminders

**Daily Reminders (built):**
- One reminder a day at a time the user picks (8:00 AM until they change it), each day about a different dua, rotating through the duas that have a source and a reference and are in the collections in `DAILY_DUA_COLLECTION_IDS` (`constants/daily-dua-config.ts`), except on **each of the 3 days of Eid** (Eid el-Fitr and Eid el-Adha), when it is always the takbir of Eid, `eid-takbir` (`EID_DUA_ID`; `isEidDay` in `lib/special-occasions.ts` takes the days from the Eid windows in `data/special.json`, so they follow the Hijri date adjustment), and except on **Fridays**, when it is always the full salawat, `dhikr-salawat-ibrahimiyyah` (`FRIDAY_DUA_ID` in `constants/daily-dua-config.ts`; the short `dhikr-salawat` is a separate dua). Eid wins when both fall on one day. Eid el-Adha counts as 3 days (10 to 12 Dhul Hijjah); to also use the takbir on the 13th, the last day of tashreeq, change `toDay` of `eid-al-adha` in `data/special.json` from 12 to 13 (this also extends the Eid el-Adha occasion: its pinned collection, banner icon and Explore block). These two are looked up among all the duas, whatever their collections, source or reference (the takbir is in no collection and has no source or reference). `duaOfTheDay` in `lib/daily-dua.ts` picks the dua and is shared with the Home banner, which only adds a length check; both apply the source, reference and collection rules and the Eid and Friday rules because they are inside `duaOfTheDay`, which takes the Hijri date adjustment (`featuredDuaOfTheDay(date, duas, adjustment)`; the reminder passes `settings.hijriAdjustment`). The notification shows the dua's title and the start of its transliteration (the title alone when the dua has none), and tapping it opens that dua.
- Still to do: choose a specific collection or a random dua, and a notification preview.

**Ramadan-Specific Reminders (not built):**
- Pre-Iftar dua (15 minutes before)
- Suhoor time reminder
- Taraweeh prayer reminder
- Zakat al-Fitr reminder
- These need prayer times (see the optional prayer times integration), so they wait for that. The countdown to Ramadan, "Ramadan Mubarak" and the last 10 nights are built (below).

**Special Reminders (built, one toggle in Notifications):**
- Everything that is not the daily reminder is one toggle, **Special reminders** (saved as `monthlyReminders`, on by default like the daily reminder; nothing is sent until the user allows notifications). It covers Ramadan, Eid, Dhul Hijjah and the other special days.
- The list is `REMINDER_TARGETS` in `lib/reminders/targets.ts`; the words are the `reminder.*` texts in `locales/en.ts`.

| Special day | Before | On the day |
|---|---|---|
| Ramadan | 100, 50, 30, 7 and 1 days before (morning) | "Ramadan Mubarak!" (morning) |
| Last 10 nights of Ramadan | | Evening of the 20th ("the last ten nights begin tonight") and the evenings before the odd nights, 23, 25, 27 and 29 ("Laylatul Qadr may be tonight"), because the Hijri day starts at sunset |
| Eid el-Fitr, Eid el-Kabir | 3 days before (morning) | "Eid Mubarak!" (morning) |
| Dhul Hijjah (first ten days) | 3, 2 and 1 days before (evening) | morning |
| Day of Arafah | 3, 2 and 1 days before (evening) | morning |
| Ashura | 3, 2 and 1 days before (evening) | Tasu'a (9th) and Ashura (10th), morning |
| Islamic new year, Mawlid, Isra and Mi'raj | | morning |

- Mornings are 7:30 AM and evenings 5:00 PM (`constants/reminder-config.ts`). The far-out ones say "about 100 days", and the countdowns say the start can move a day after the moon sighting.
- **At most one special reminder a day.** If two fall on the same day the day itself wins over a night, and a night wins over a countdown.
- The words about Mawlid and Isra and Mi'raj are neutral ("the day many Muslims remember...") because scholars differ on marking them.

**How it works (built):**
- **Local notifications only.** Everything is scheduled on the phone with `expo-notifications`, so it works offline and needs no server (`lib/reminders/scheduler.ts` is the only file that talks to the library). Push notifications, for example "Maryam shared a dua with you", need the backend and are still to do.
- **Notification centre:** a reminder only moves into the centre when it was sent since the app last looked (`lastCheckedAt`, kept with the notifications). If the app was last open more than 14 days before (`MAX_DELIVERY_GAP_DAYS`), or the phone's clock went back, nothing is listed, because the app cannot know what the phone really sent. A moved phone clock (testing) therefore no longer fills the centre with old reminders.
- **What is built where:** `lib/reminders/build-reminders.ts` works out the list (a pure function, tested), `useReminderScheduling` (`hooks/use-reminder-scheduling.ts`, mounted in `app/_layout.tsx`) schedules it, `useNotificationRouting` handles a tap, `NotificationPermissionProvider` asks for permission, and the `notifications` Redux slice (saved as `notifications:v1`) holds the notification centre and what is scheduled.
- **A rolling window.** The daily reminder is scheduled 14 days ahead (a different dua each day), and the special ones about 4 months ahead (`SPECIAL_HORIZON_DAYS`, enough for the 100 days before Ramadan). iOS keeps at most 64 pending notifications, so no more than 60 are ever scheduled and the farthest special ones are left out until they come closer.
- **Scheduled again** (everything is replaced, nothing is added to) when the app opens or comes to the front, when the day changes, when the permission is allowed or taken away, and when the daily reminder or its time, the Special reminders toggle, the Hijri date adjustment, the language or the duas change. So if the app is not opened for two weeks the daily reminders run out, and open it again to top them up.
- **Android** has two notification channels (Daily dua and Special days), created at start-up, so the user can change each one in the phone's settings. **The notification icon:** on Android the small icon is `assets/images/notification-icon.png` (96x96, the prayer beads in white on transparent; Android draws it in one colour, so a coloured logo would become a white square) and its colour is the logo's gold `#C2A462`, both set in the `expo-notifications` plugin in `app.json`. On iOS a notification always shows the app icon, `assets/images/icon.png`, which cannot be set separately. In Expo Go the notifications show Expo Go's own icon: your icons only appear in a development or store build.
- **Expo Go:** on iOS local notifications work, but a development build is the safe way to test them. Expo Go on Android (SDK 53+) no longer includes `expo-notifications`, and even importing it logs an error, so `scheduler.ts` only loads the library outside Expo Go on Android; there, reminders do nothing and the permission reads as denied. The hooks reach the library only through `scheduler.ts` (`useLastNotificationResponse`, `isDefaultTap`, `clearLastNotificationResponse`, `onNotificationReceived`).

**Permission (built):**
- Turning a reminder on first shows the app's own explanation ("Get gentle reminders?" and what is sent), then the system question. A "Not now" leaves the toggle off. A "no" to the system question shows "Reminders are turned off" with **Open settings**. If the system will not ask again, that message is shown straight away.
- A toggle shows as off while notifications are not allowed, even when the saved choice is on, because nothing would be sent. The Settings row says "Turned off. Tap to allow notifications", and the preferences screen has a banner with a button to allow them.

**Notification preferences screen (built, Settings > Notification preferences):**
- Permission banner, Daily reminder toggle and **Reminder time** (a time picker saved in settings: `dailyReminderTime`), Special reminders toggle, the Notification centre, and **Send a test notification** (arrives in a few seconds; delete the row once you have tried it).
- Sound and vibration are not settings: notifications use the phone's own sound and vibration.

**Notification centre (built):**
- A bell with the number of unread notifications on the Home header, and a row in Settings. It lists the reminders that have been sent, newest first, kept on the device (the last 100). The daily dua reminder is not listed: it is still sent as a phone notification, but the kinds in `KINDS_NOT_IN_CENTRE` (`constants/reminder-config.ts`; `isShownInCentre` is checked when a reminder is delivered and when the saved list is loaded, so old daily items disappear too) stay out, so the centre only holds the special days and the shares.
- **Shares in the centre:** two kinds, shown with the reminders and sorted with them. *Received* ("Maryam A. sent you a dua", with the dua's or collection's name; tapping opens Shared with you) is listed for every share sent to the user, also after they answered it. *Accepted* ("Maryam A. accepted what you shared"; tapping opens Sent shares) is listed for the sender when the recipient accepts, at the time of the answer. A decline is not announced to the sender; it only shows in Sent shares. They are not copied into the `notifications` slice: `getShareEvents` (`lib/share-notifications.ts`, pure) reads them from the `kindred` slice's `shares`, `useShareEvents` adds whether each was opened, and `useNotificationCentre` merges them with the reminders into the list of the screen. The slice only keeps `readShareEvents` (ids of the opened ones) and `shareEventsClearedAt` (Clear all hides the shares up to that time). The unread number on the bell and in Settings counts both (`useUnreadCount`). With `REQUIRE_SIGN_IN_TO_SHARE` on, a guest sees no share notifications (`useSharingBlocked`). A phone push for a new share needs the backend and is not built.
- A reminder goes into the centre when its time has passed and the app next opens (or at once if the app is open when it arrives), so it is there even if the notification was swiped away.
- Tapping an item marks it read and, for an item about a dua, opens that dua (none do now that the daily reminder is not listed). **Mark all as read** and **Clear all** are in the header.
- Notifications about a share wait for the share inbox, which is not built yet.
- Tapping a Ramadan or Dhul Hijjah countdown notification opens the countdown pop-up instead (see [Special Occasions](#special-occasions)).

### Month Mode

**Automatic Detection:**
- Ramadan mode
- Dhul Hijjah mode (10 days)
- Other Islamic months

**How the app knows (built, no screens yet):**

- `lib/islamic-season.ts` is the one place that works out the Islamic year. `getIslamicSeason(date, adjustment)` returns today's Hijri date, `isRamadan` and `ramadanDay`, `isDhulHijjah` and `dhulHijjahDay`, `isFirstOfRamadan` (the day to say "Ramadan Mubarak"), `isEid` (Eid el-Fitr, 1 Shawwal, or Eid el-Kabir, 10 Dhul Hijjah), `occasion` (also the 1st of Dhul Hijjah, the Day of Arafah, the Islamic new year, the 9th and 10th of Muharram as `tasua` and `ashura`, `mawlid` on 12 Rabi' al-Awwal and `israMiraj` on 27 Rajab), `ramadanNight` (the night of Ramadan that starts this evening), `isLastTenNights` and `isLaylatulQadrNight` (the odd nights 21 to 29), `daysUntilRamadan` and `daysUntilDhulHijjah`, the dates they start (`ramadanStartsOn`, `dhulHijjahStartsOn`, local midnight, for scheduling reminders), and `next`: whichever of the two starts first from tomorrow on. During Ramadan `daysUntilRamadan` is next year's, so check `isRamadan` first. These are pure functions, so the reminders and the screens all read the same answer.
- Screens use the hook `useIslamicSeason()`, which follows the setting below and works the answer out again at midnight (and when the app comes back to the front), so an app left open overnight is never a day behind.
- **No API is used.** Dates come from `lib/hijri.ts`: the phone's own Umm al-Qura calendar (the official Saudi calendar, worked out by calculation), with a built-in tabular calendar as the fallback. It works offline.
- **Hijri date adjustment** (Settings, "Islamic calendar"): -1, 0 or +1 day. Many communities, Nigeria included, start Ramadan and Eid from a local moon sighting, which can be a day different from Umm al-Qura. "1 day behind" = months start a day later; "1 day ahead" = a day earlier. The date in Settings, Ramadan, Dhul Hijjah and Eid all follow it, and it is saved on the device (`hijriAdjustment` in `settings:v1`).
- **Special occasions calendar** (Settings, "Islamic calendar", opens `app/special-occasions.tsx`): every special occasion of the next 12 months, once each, at the date it is next on, with its Hijri date, its Gregorian dates (the first to the last day; one date for a single day) and "On now", "Tomorrow" or "In N days". The ones on now come first, then by what comes next. A Hijri year is about 354 days, so the next 12 months already holds each occasion once; a longer list would only repeat them. `getUpcomingOccasions` (`lib/special-occasions.ts`, pure) works out the dates with the same window helpers as the Explore block (`isInWindow`, `daysUntilStart`), so nothing is defined twice; a window that ends on the 30th ends on the 29th in a 29-day month. `leadDays` is not used (it only decides when the app starts showing an occasion). `useOccasionCalendar` gives the screen the occasions in the app language, with the dates following the Hijri date adjustment, and works them out again when the day changes. The dates are Umm al-Qura estimates: a note on the screen says moon sighting can move the real day by one. Tapping a row opens that occasion's Explore articles. Dates are written by `formatDate` (`lib/format-date.ts`), which Settings' sync text uses too. New occasions in `data/special.json` appear here by themselves.
- A Hijri day really starts at sunset; the app changes day at midnight, like a calendar. That is why the night fields look at tomorrow's date: the 27th night starts on the evening of the 26th, so `ramadanNight` is 27 for the whole of the 26th. It is null on the last evening of a 29-day Ramadan (the next night is Eid eve). After midnight the night number is a day ahead of the real one until sunset, which a reminder sent in the evening never hits.
- **Later, with the backend:** an official start date for Ramadan, Dhul Hijjah and Eid that you update after the sighting announcement. The app would fetch it and use it instead of the calculated date (that is also what a push "Ramadan Mubarak" would follow).

**Ramadan Mode Features:**
- **Explore Screen:** Ramadan card appears at top
- **Home Screen:** AI priority collection emphasizes Ramadan duas
- **Extra Reminders:**
  - More frequent notifications
  - Ramadan-specific alerts (Iftar, Suhoor, etc.)
  - Last 10 nights special reminders
- **Ramadan Collection:** Auto-created or promoted
- **Ramadan Countdown:** Display countdown to/within Ramadan

**Dhul Hijjah Mode:**
- Similar priority collection for the 10 blessed days
- Specific duas for these days highlighted

### Toasts

Short messages that go away by themselves: "Dua added successfully!", "PDF saved", "Saved to your photos", "Text copied", "Sent to Maryam A.".

- **Use it from any screen:** `const toast = useToast()` then `toast.success(message)`, `toast.error(message)` or `toast.info(message)` (`hooks/use-toast.ts`). A second argument `true` keeps the toast on screen a little longer, for a message with two parts.
- **Android** shows the phone's own toast (`ToastAndroid`); it cannot be styled. **iOS** has no native toast, so the app draws a banner at the top of the screen (`components/ui/toast-host.tsx`, colors in `constants/toast-theme.ts`). Tap it to close it; VoiceOver reads it out.
- **Toast or Alert?** A toast is for what went well and needs no answer. Keep `Alert` for a confirmation (delete, change a locked source), a missing field, and an error the person has to read.
- **Where the iOS banner is drawn:** `ToastProvider` (in `app/_layout.tsx`) keeps the toast, and a `ToastHost` draws it. A native Modal covers everything under it, so the root layout, `BottomSheet`, `DialogModal` and the Add dua screen (`app/modal.tsx`) each hold a `ToastHost`; the one opened last draws the toast, and when it closes the next one takes over. A new Modal or modal screen needs a `<ToastHost />` inside it.
- **Where toasts are used today:** Add dua (added, and existing duas added), Save to collection (collections updated), Edit collection (name and icon updated, duas removed, duas permanently removed, dua updated, deleted), PDF export (saved), and the share sheet (saved to photos, copied, sent, and what went wrong). Errors that need reading stay `Alert`s.

### Backup and Sync

Sync works a bit like Git's push then pull, except conflicts are never merged by hand: the latest change wins, and ties go to the server.

A signed-in user's changes are sent to the [dua-api](https://github.com/Hikmahx/dua-api) backend (`EXPO_PUBLIC_AUTH_API_URL`). Then what changed on the server is downloaded. The data side (`updatedAt`, deleted lists, the last-write-wins rule) is in [DATA.md](DATA.md#sync).

- **Who:** only a signed-in user syncs. A guest sees one row in Settings (Backup & sync) that leads to the profile screen to sign in.
- **Settings > Backup & sync:** *Sync automatically* (on by default), *Wi-Fi only* (shown while automatic sync is on), and *Sync now*, whose line says when the last sync was and how many changes are still waiting (`Last synced 5 min ago · 2 changes waiting`), or that it is waiting for Wi-Fi or the internet, or that the last sync did not work. *Sync now* works on mobile data even with Wi-Fi only on, and says how it went in a toast. Automatic syncs are silent.
- **When it syncs by itself** (`hooks/use-auto-sync.ts`): a few seconds after the app opens or the user signs in or turns the switch on; when the app comes back to the front (at most every 5 minutes); 15 seconds after the last change (so several edits become one sync); and when the internet comes back. After a failed or offline attempt it stays quiet for 5 minutes. "Wi-Fi only" and being offline are decided in the sync thunk (`redux/sync-thunk.ts`), which also never runs two syncs at once.
- **What is waiting:** `getUnsyncedInfo` (`lib/sync-status.ts`) counts what changed since `lastSyncedAt`: duas, collections, the favorites list and deletions. `lastSyncedAt` is the time the last successful sync *began*, so something changed while it ran is still counted as waiting afterwards. A confirmed sync clears the deleted lists up to that time. Signing in or out starts again (`lastSyncedAt` is empty), because the next account has nothing on the server yet.
- **Home banner** (`components/sync/sync-banner.tsx`, rules in `getSyncBanner`): signed in, with changes waiting for 7 days or more since the last sync: "Your duas are not backed up" with a Sync now button. A guest with at least 3 duas and collections of their own: "Back up your duas" with a Sign in button. Closing it hides it for 3 days (30 for the sign-in one). It never shows when nothing is waiting.
- **Saved on the device:** `sync:v1` has `auto`, `wifiOnly`, `lastSyncedAt`, `cursor` and `bannerDismissedAt`. What is happening now (syncing, failed, waiting for Wi-Fi) is not saved.
- **Sending** (`lib/sync-push.ts`): everything stamped after `lastSyncedAt` and every deletion goes to `POST /library/batch`, deletions first, in batches of at most 100 changes and 1 MB. If a batch fails, the whole sync is retried later; the server keeps the later copy, so sending something twice is safe.
- **Sign out:** the added duas, collections, favorites and Dua journal are removed from the device (they stay in the account). The confirmation warns when changes have not been synced. The journal goes back to the five starter lists. A session that just expires removes nothing; if a different account then signs in, the user is asked before those duas are removed, and they are never uploaded to it. After Delete account the duas stay as a guest's.
- **Dua journal** (`lib/journal-sync.ts`): lists, each dua, and the order of the lists sync separately, so two devices adding to one list keep both. Untouched starter lists are dated 1970 so any real copy wins. The account holds at most 10 lists. A list the server refuses stays on the device, marked "Not synced", and is sent again on every sync until there is room; signing out warns that it will be lost.
- **First sync after signing in:** what was added as a guest goes to the account. The account's favorites are downloaded first and joined with the guest's, so neither list replaces the other. Collections with the same name are both kept, the second as "Name (2)".
- **Ignored changes:** when the server answers `superseded` (it has a newer copy), everything is downloaded again, so the phone takes that copy.
- **Downloading** (`lib/sync-pull.ts`): `GET /library?since=<cursor>` comes after sending. The server's copy wins unless this device changed the item after the sync began. The first download replaces the synced duas and collections (everything here was just sent). The cursor is saved only after the downloaded library is written to the device. A dua the download removes also leaves the favorites and collections (a collection left empty is deleted), and that change is sent on the next sync.
- **Still to do:** the real internet and Wi-Fi check in `lib/network.ts` (see the instructions inside: `expo-network`). The constants to adjust are at the top of `lib/sync-status.ts` (7 days, 3 items, snooze days) and `hooks/use-auto-sync.ts` (the delays).

### Share Features

The share icon on the Dua screen opens the **share sheet**, laid out like Instagram's: a fixed search field with a **groups icon** at the top, your kindred scrolling in the middle, and a row of apps and actions fixed at the bottom that scrolls sideways.

**Kindred.** "Kindred" is the app's word for the people you share duas with ("a kindred", "my kindred": the word is the same for one and many). Someone becomes kindred when you save them as such. Kindred can be put in **groups**: Family, Friends, Mosque and Classmates (`KINDRED_GROUPS` in `data/types.ts`; a person can be in several, or none). The groups are one-way like the rest: if Ali saves Sara as kindred, Sara is not Ali's kindred until she saves him.

**The sheet**

| Part | What it does |
|---|---|
| Search field | Filters your kindred by name or email. In "Add by code" it takes the user code instead. |
| Groups icon (right of the search) | Switches the middle between **kindred** and **groups**. Tapping a group picks it (a tick) and so everyone in it; tap again to let them go. A group is picked by itself: picking Friends does not mark Classmates, even when someone is in both. Tapping a person in the kindred view takes them out of a picked group, or adds them on their own. |
| Middle grid | Three columns, scrolls up and down. First cell is **Add by code**; below it your kindred A-Z (people found by code and not saved show with "One-off"). Tap to pick. |
| Bottom row | Scrolls sideways: **Save image**, **Card**, then **WhatsApp, Instagram, Facebook, X, Telegram, Messenger** and **More**. Once someone is picked, the row is replaced by **Send to 1 group**, **Send to 3 people** or **Send to 2 groups and 1 person**. |

**Who can be sent to kindred.** Every dua (built in or not), and every collection the user made that has duas. A dua's sheet is the kindred picker plus the bottom row (picture, text, apps); a collection's sheet is the kindred picker only, and only collections the user made can be shared (`isEditableCollection`).

**Share Options** (the bottom row)

| Option | What happens |
|---|---|
| WhatsApp, Instagram, Facebook, X, Telegram, Messenger | The **card picture** goes to that app (the app opens with the picture ready; X also gets a short caption). Done with `react-native-share`, which needs a development build. Where it is not available (Expo Go) or the app is not installed, the system share sheet opens instead, so it still works. See `lib/share/social-share.ts`. |
| Save image | The card is saved to the device's photos (`expo-media-library`; it only asks for permission to add pictures, never to read them). |
| Card | Opens the card editor (below). |
| More | The system share sheet with the card picture: any other messaging app, Messages, AirDrop, Nearby Share, Files... |
| Send to kindred | Pick people (or a group, or someone by code) and tap **Send**. One share is created per person (see [Flow: shares](#flow-shares)), and a toast says who got it (and who already had it waiting). |

**Copy text** is not in the share sheet: the copy icon in the Dua screen's bottom bar does it (`hooks/use-copy-dua.ts`, which uses `buildShareText` with every part switched on).

**Beautiful Card Generator** (`components/share/share-card.tsx`)

- Title, the dua's Arabic (in the Arabic font chosen in Settings), transliteration, translation, and the source (for example `Al-Anbiya · 21:87`).
- The **app watermark** at the bottom: the prayer-beads logo and "My Dua Collection" (`SHARE_APP_NAME` in `constants/share-config.ts`; `SHARE_APP_URL` is empty until the app is in the stores, and is added to the shared text once it is set).
- A frame, an ornament under the title and a pattern of eight-pointed stars that fades out towards the middle, so the text always sits on a calm ground.
- Three styles, **Emerald** (the brand gradient), **Night** and **Cream** (`constants/share-theme.ts`). The card keeps its own colors in light and dark mode, because it is a picture people send around.
- At least 4:5 (the Instagram portrait shape); a long dua makes it taller and its text a little smaller (`getCardTextScale` in `lib/share/card-layout.ts`).
- The picture is always taken from a copy of the card drawn **off screen at 360 px wide** and saved at **1080 px wide** (`CARD_EXPORT_WIDTH`), so it looks the same on every phone, whatever size the preview is.
- The **Card** screen shows a preview and lets the person change the style and switch the transliteration, translation and source on or off (a part the dua does not have is not offered). These choices apply to every action in the sheet (the copy icon of the Dua screen always copies everything the dua has).

**Add by code** (the "Flow: user code" below) is built into the sheet: tap the dashed **+ Add by code** cell, type the code in the search field and tap **Find**.

**Trying it with the dummy data.** The app starts as a guest, and the share sheet then sends as the sample user in `data/data.json` (Ibrahim Yusuf, who has five kindred). Codes to type: `SA-4K7M9A` (Sara A.: not kindred, so it asks **Save as kindred?**), `MA-GEXW9A` (Maryam A.: already kindred, so the question is skipped), `IY-6C9A9A` (your own code, ignored), `ZZ-222222` (nobody: "No user with that code..."), `hello` (cannot be a code). More than 10 lookups in a minute are refused, as the backend will do. Set `REQUIRE_SIGN_IN_TO_SHARE` in `constants/share-config.ts` to `true` to ask guests to sign in before sending to kindred (the apps in the bottom row still work).

#### Flow: user code (adding kindred)

- **Getting a code.** At first sign-in the backend builds the code: your two initials plus 6 random characters (`generateUniqueUserCode` in `lib/user-code.ts`). It checks that nobody has it and tries again if someone does. A name change never changes it. The profile shows it as `BG-7K3M9A` with a **Copy** button and a **Reset code** option.
- **Adding someone while sharing.**
  - The receiver tells the sender their code.
  - The sender taps Share, then **Add by code**, and types it. Case, spaces and hyphens don't matter, so `bg 7k3m` works.
  - If the text can't be a code, the app says so without making a request. The sender's own code is ignored.
  - The backend looks the code up, limited to about 10 lookups a minute per user (`createLookupLimiter` in `lib/kindred.ts` is the same rule for the dummy data).
  - If nobody has it, the app says: "No user with that code. Check it and try again."
  - If someone does, a confirmation shows their avatar and first name plus last initial.
  - After confirming, the app asks **Save as kindred?** (with the groups to put them in, optional). **Yes** adds a kindred row; **No** leaves it as a one-off share. If they're already kindred, the app skips the question.
- **Resetting.** A new code replaces the old one, and the old code stops working immediately. Kindred and shares are unaffected.

#### Flow: shares

- **Sending.** The sender opens a dua and taps Share. They pick kindred in the grid, a group, or someone by code. Each person gets one share with `status: "pending"` (`buildShares` in `lib/kindred.ts`; someone who already has the same item waiting from the sender is skipped, and the sheet says so).
- **Receiving.** The recipient sees pending shares in **Shared with you** and can accept or decline. A declined share changes nothing. See [Receiving shares and managing kindred](#receiving-shares-and-managing-kindred).
- **On accept** (the rules are in code in `lib/share-rules.ts`, used by the inbox screen):
  - Collection: its name is compared with the recipient's collections (pre-made and their own), ignoring case and extra spaces (`isCollectionNameTaken`). The `receiveSharedCollection` thunk checks it again and refuses a taken name.
  - Dua: the recipient picks a collection, and the app checks whether it already holds a dua with the same `source` and `reference` (`findDuplicateDua`).
  - If there's no duplicate, the item is copied into their library as if they made it: the copy gets a new id and `sharedBy` set to the sender; a dua copy also gets `origin: "shared"`; a collection copy gets `isUserCreated: true`, and its duas come with it (`buildSharedDuaCopy`, `buildSharedCollectionCopy`).
  - The share becomes `accepted` and gets a `respondedAt` date (`respondToShare`).
- **After.** The copy is the recipient's own. Edits by either person don't reach the other, and if it was shared onward, `sharedBy` is the person who sent it on.

**Files.** `components/share/` has the two sheets (`share-dua-sheet.tsx`, with the picker, the row of apps and the card editor, and `share-collection-sheet.tsx`, which is only the kindred picker) and the two screens they are made of (`share-picker-step.tsx`, whose bottom row is an optional `actions` slot, and `share-card-step.tsx`), the grid, the Add by code steps (`code-flow.tsx`), the bottom row (`share-actions-row.tsx`) and the card (`share-card.tsx`, `share-card-background.tsx`). The state is in three hooks: `useShareSheet` (what both sheets share: the picker, resetting it on close, the sign-in step), `useSharePicker` (who is picked, the code flow) and `useShareCard` (a dua's card and its actions). Every change to kindred and shares goes through `useKindredActions` (like `useUserActions`), so a backend replaces it in one place. The `kindred` Redux slice holds the `kindred` and `shares` tables and is saved as `kindred:v1`. `lib/kindred.ts` has the pure rules (they are tested), `lib/share/` has taking the picture, saving, the apps and the shared text, and `constants/share-config.ts` / `share-theme.ts` the settings and colors.

#### Receiving shares and managing kindred

Three screens, all reading and writing the `kindred` slice (so they work with the dummy data and survive a restart):

| Screen | Route | What it does |
|---|---|---|
| Shared with you | `app/shared-with-you.tsx` | The pending shares for the user, newest first. Each card has the sender (avatar, name and last initial), what was sent (a dua shows title, Arabic, translation and source; a collection shows its icon, name and size), and **Accept** / **Decline**. A share whose item can no longer be found can only be declined. |
| Manage kindred | `app/kindred.tsx` | The kindred A to Z with their groups. Tapping one opens a sheet to change groups (saved with **Save**) or **Remove from kindred**. The **+** opens **Add by code** (same lookup and 10-a-minute limit as the share sheet, then groups, then **Save as kindred**; someone already kindred is not added twice). Removing a kindred does not touch shares. |
| Sent shares | `app/sent-shares.tsx` | What the user sent, in sections Pending, Accepted and Declined, with who and when. Each section shows only the latest `SENT_SHARES_PER_STATUS` (10, in `constants/share-config.ts`), newest first by the date shown (`groupSentShares` in `lib/shares.ts`); older shares stay in the `kindred` slice but are not listed. |

**Where they open from.** **Settings > Sharing** (all three, right after Notifications; the inbox row's subtitle counts the pending shares, `usePendingShareCount`), and icons in the inbox header for Manage kindred and Sent shares. If `REQUIRE_SIGN_IN_TO_SHARE` is `true` and nobody is signed in, the three screens (and the share sheet) show a message with a **Sign in** button instead.

**Accepting a dua.** The sheet lists the user's collections (pre-made ones are read only, so they are not listed) and **New collection**. After a collection is chosen the duplicate check runs (`findDuplicateDua`: same `source` and `reference` already in that collection). On a duplicate the user can **Choose another** or **Add anyway**. The copy has a new id, `origin: "shared"` and `sharedBy` set to the sender, goes into the chosen collection in one step (`createDuaInCollections`), and the share becomes `accepted`.

**Accepting a collection.** The name check (`isCollectionNameTaken`) includes the pre-made collections. With a free name the collection is added at once. On a duplicate a dialog asks for another name, starting from a free suggestion (`Morning (2)`, from `suggestCollectionName`), so both are kept; **Cancel** adds nothing and the share stays pending. The copy has a new id, `isUserCreated: true` and `sharedBy`. Its duas come with it: a built-in dua is the same on every device, so the collection just lists its id; any other dua is copied (new id, `origin: "shared"`, `sharedBy`). This is `buildReceivedCollection` in `lib/shares.ts` and the `receiveSharedCollection` thunk.

**Sharing a collection.** **Share collection** in the menu of the Collection screen opens a sheet with the kindred picker only (`ShareCollectionSheet`; the sheet of a dua has the same picker plus the bottom row). Sending creates one pending share per person with `type: "collection"`. A collection has no card, no Save image, Copy text or app buttons: those are only on a dua's sheet.

**Files.** Screens: `app/shared-with-you.tsx`, `app/kindred.tsx`, `app/sent-shares.tsx`. Parts: `components/shares/` (`share-request-card`, `shared-item-preview`, `accept-dua-sheet`, `kindred-row`, `edit-kindred-sheet`, `add-kindred-sheet`, `sent-share-row`, `sign-in-notice`) and `components/settings/sections/sharing-settings.tsx`. Hooks: `useShareInbox` / `usePendingShareCount` (what is waiting, what was sent, and reading a share's item), `useAcceptCollection` (the collection accept flow), and `useKindredActions`, which now also has `updateKindredGroups`, `removeKindred` and `respondToShare`. Rules: `lib/shares.ts` (inbox, sent list, `resolveSharedItem`, the copies, the name suggestion) on top of `lib/share-rules.ts`. State: the `kindred` slice has `kindredGroupsUpdated` and `kindredRemoved`, and the collections slice has `collectionReceived`.

**Trying it with the dummy data.** As the sample user (Ibrahim Yusuf) two shares are waiting: the collection `Dhikr` from Maryam (the name is taken by the pre-made `Dhikr`, so it shows the rename dialog) and the dua `Upon Waking` from Omar (to see the duplicate check, first save that dua in one of your own collections, then accept it into the same one). Sent shares has four: Pending (`Morning` to Fatima), Accepted (a dua to Maryam, `Morning` to Omar) and Declined (a dua to Bilal). While there is only dummy data, an item a share points to is looked up in `dua.json` and `collection.json` (`resolveSharedItem`); with the backend the share carries the sender's item.

**Native modules.** The share sheet adds `react-native-view-shot` (takes the picture), `expo-media-library` (saves it), `react-native-share` (sends it straight to an app) and `expo-build-properties` (needed by react-native-share's config plugin). Their settings are in `app.json` (the photo permission texts, and the apps the share plugin may open). After pulling this change run `npm install` and rebuild a development build (`npx expo prebuild` then `npx expo run:android` / `run:ios`). In Expo Go the app still works, but the apps in a dua's bottom row open the system share sheet instead, and on Android saving to photos is limited.

**Collection Export:**
- **PDF Download:** see [PDF export](#pdf-export)
  - Entire collection exportable
  - User choice of content (a dialog of switches, see below)
  - Formatted for printing
  - Includes collection name and metadata

## Technical Stack

### Built with

- **Frontend:**
  - React Native
  - Redux Toolkit
  - Tailwind CSS
  - Expo file-based routing

- **Backend:**
  - Node.js - Runtime environment
  - Express.js - Backend framework
  - MongoDB - NoSQL database
  - JWT

- **AI & Services:**
  - Groq API - AI assistant for dua recommendations and Islamic Q&A
  - Google Vision API / Tesseract OCR - Image text extraction for dua scanning
  - [TBD] - Translation API (Google Translate API / DeepL)
  - [TBD] - Audio hosting/streaming service
  - [TBD] - Push notification service (Firebase Cloud Messaging / OneSignal)

- **Storage:**
  - Local caching for offline access (AsyncStorage)
  - Cloud sync for user-created collections (MongoDB Atlas)
  - [TBD] - Cloud storage for images/audio (AWS S3 / Firebase Storage / Cloudinary)

- **Additional Libraries:**
  - PDF generation: `expo-print` (HTML to PDF on the device), `expo-sharing`, `expo-file-system`, `expo-asset` (see [PDF export](#pdf-export)). `pdf-lib` was ruled out because it cannot shape Arabic text
  - Reminders: `expo-notifications` (local notifications, scheduled on the phone) and `@react-native-community/datetimepicker` (the reminder time). See [Smart Reminders](#smart-reminders)
  - Share functionality: `react-native-share` (send the card picture straight to WhatsApp, Instagram, Facebook, X, Telegram, Messenger), `react-native-view-shot` (takes the picture of the card), `expo-media-library` (saves it), `expo-sharing` (system share sheet). See [Share Features](#share-features)
  - Image picker (react-native-image-picker / image_picker)
  - Audio player (react-native-sound / audioplayers)

### Planned integrations

- Islamic calendar API for date conversion (Hijri <-> Gregorian): not needed for now, the phone's Umm al-Qura calendar is used (see [Month Mode](#month-mode)); a backend setting for the officially announced start dates is planned instead
- Prayer times API (optional integration for reminder timing)
- Translation APIs for multiple languages
- Text-to-speech for audio generation
- Social media SDKs for sharing
- Analytics for app usage insights (optional)

## Design Inspiration

**App References:**
- **Dhikr and Dua** - UI/UX patterns for Islamic content and commentary display
- **Al Quran (by Greentech Apps Foundation)** - filter/menu icon, Word-by-word translation feature with root word analysis, translation & transliteration toggle
- **Instagram** - Multi-collection save feature (a post can be saved to multiple collections)

**Visual Style:**
- Clean, modern Islamic aesthetic
- Subtle geometric patterns (Islamic art motifs)
- Calligraphy accents for Arabic text
- Color palette: Deep greens/blues with gold accents
- Highly readable Arabic typography (multiple font options)
- Card-based UI design for duas and collections
- Smooth animations and transitions
- Respectful, spiritual atmosphere

**Design Principles:**
- Distraction-free reading experience
- Accessibility (adjustable font sizes, high contrast)
- Offline-first approach
- Fast, responsive interactions
- Beautiful share cards for social media

## To do

### Core Features (MVP)
- [ ] Authentication and user management (email required for cloud sync)
<!-- - [x] Bottom navigation setup (5 screens)
- [x] Dark/light mode with a saved preference
- [x] Dua data model (source, reference, translations, collection, info, tags, origin) loaded from `data/dua.json`
- [x] Reusable collection icon library (see [Icon Library](#icon-library))
- [x] Splash screen
- [x] Dhikr collection (18 dhikr duas in `data/dua.json`)
- [x] One shared search for every list and search box (see [Search](#search))
- [x] **Explore Screen UI:**
  - [x] Search bar that filters the topics
  - [x] 3x3 topics grid that fills the remaining height
  - [x] Light and dark themed cells and background pattern
  - [x] Dua journal tile and its screen frame (replaced the Ask DuaAI chat)
  - [x] Dua journal: lists and their duas (create, rename, edit, delete, reorder, copy, share)
- [ ] **Home Screen:**
  - [x] Collections grid view (2, 3 or 4 columns by screen width)
  - [x] Reorder collections by dragging (Reorder in the filter menu), saved on the device
  - [ ] Collections list view
  - [x] Filter tabs (My Collections, Pre-made, All)
  - [x] Open a collection by tapping its card
  - [ ] Reorganizable collections
  - [x] Fixed "+" button for adding duas -->
- [ ] **Manual Dua Entry:**
  <!-- - [x] Form with title, Arabic, translation, collection, source and reference
  - [x] Transliteration (optional)
  - [ ] Info (rich text) field
  - [x] Multi-collection assignment (the user's own collections only)
  - [x] Create a collection from the form ("+" pill), made only when the dua is saved
  - [x] Save to local cache -->
  - [ ] Save to backend
- [ ] **Collection Management:**
  <!-- - [x] Collection screen: name, dua count, numbered list with source line, search
  - [x] Filter by surah or hadith name (menu above Appearance), and search by those names -->
  <!-- - [x] Create custom collections (together with their first dua) -->
  <!-- - [x] Add a dua to one or more collections from the Dua screen's **Save to collection** sheet (the + in the bottom bar) -->
  - [ ] Collection description
  <!-- - [x] Sort duas within collections -->
  <!-- - [ ] Edit/delete collections -->
- [ ] **Dua Detail View:**
  <!-- - [ ] Arabic text display -->
  - [ ] Translation (toggle on/off)
  - [ ] Transliteration (toggle on/off)
  <!-- - [ ] Collections indicator -->
  <!-- - [ ] Bookmark icon -->
  <!-- - [ ] Share button -->
  - [ ] Open it from the Collection and Bookmark lists
<!-- - [ ] **Tasbih Counter:** -->
  <!-- - [x] Simple counter screen -->
  <!-- - [ ] Customizable counters per dua -->
  <!-- - [ ] Preset counters for morning/evening adhkar -->
<!-- - [ ] **Bookmark System:** -->
  <!-- - [x] Bookmark screen with all saved duas, the collections each one is in, search, and the surah / hadith filter -->
  <!-- - [ ] Save/unsave duas -->
  <!-- - [x] Remove a bookmark from the list -->
<!-- - [ ] **Profile Screen:** -->
  <!-- - [x] Basic settings (appearance, language) -->
  <!-- - [ ] Today's Islamic date -->
<!-- - [x] Local caching for offline access -->
- [ ] Cloud sync for collections

### AI & Advanced Input
- [ ] **Image OCR:**
  <!-- - [x] Camera integration (UI done) -->
  <!-- - [x] Gallery image upload (UI done) -->
  - [ ] Text extraction from images (placeholder until the backend `POST /api/duas/scan` exists: Google Vision with the Arabic language hint)
  <!-- - [x] Review and edit scanned text (fills in the manual form, with the Auto-filled tags) -->
  - [ ] Auto-detect translation (the backend returns it when it can; matching the scanned Arabic against the built-in duas first would give better translations)
- [ ] **AI generated dua:**
  <!-- - [x] Prompt screen with examples and a "the AI can make mistakes" note (UI done) -->
  - [ ] The AI call (placeholder until the backend `POST /api/duas/generate` exists)
  - [ ] "Refine suggestion" (ask again with a change, instead of starting over)
- [ ] **Source verification agent (backend):** an AI agent that checks the source and reference of every image-scanned and AI-generated dua before it is saved. It must not allow a wrong source: when the Quran reference does not match the Arabic, or the hadith does not exist or is not in that collection, it rejects it and tells the user the **right source** (surah and verse, or the hadith collection and number), which the form can then fill in. Until it exists, the form's source lock ("Are you sure?" when the source of an image or AI dua is changed) is the only guard, and the AI warning tells users to check the source
- [ ] Authenticate the scan and generate calls (send the user's token) and rate-limit them per user on the backend
- [ ] **AI Chat Assistant:**
  <!-- - [x] Chat interface on Explore screen (UI done; replies are a placeholder) -- removed: the tile is now the Dua journal -->
  - [ ] Conversation history (the chat is not saved by design)
  - [ ] Suggested prompts
  - [ ] Dua recommendations
  - [ ] Islamic Q&A
  - [ ] Save AI suggestions to collections
- [ ] **AI Priority Collection:**
  <!-- - [x] Priority collection for Ramadan/Dhul Hijjah and the other special occasions (data/special.json) -->
  <!-- - [x] Fixed position at top-left -->
  <!-- - [x] Pin icon indicator -->
  - [ ] AI-curated duas (the lists are curated by hand for now)
- [ ] **Search Functionality:**
  <!-- - [x] Search all duas by title, transliteration, Arabic, translation and tags (Tasbih dua picker, Collection screen, Bookmark screen)
  - [x] Search by surah and hadith name (Collection and Bookmark screens) -->
  - [ ] Universal search on Explore screen
  - [ ] Search by Arabic text, meaning (tags are searched already, see the Dua Data Model)
  - [ ] Filter and browse options

### Enhanced Features
- [ ] **Audio Integration:**
  - [ ] Audio player for duas
  - [ ] Upload custom audio
  - [ ] Audio file hosting
<!-- - [ ] **Word-by-Word Translation:**
  - [ ] Tap-to-reveal word meanings
  - [ ] Root word analysis
  - [ ] Grammatical notes
  - [ ] Related vocabulary -->
- [ ] **Context & Commentary:**
  - [ ] "When to recite" information
  - [ ] Historical context
  - [ ] Hadith/Quran references
  - [ ] Scholarly commentary
  - [ ] Benefits and virtues
<!-- - [x] **Share Card Generator:** (built; still to check on real iOS and Android devices, see [Share Features](#share-features))
  - [x] Beautiful card design (three styles, off-screen capture at 1080 px)
  - [x] Include Arabic, translation, transliteration (and source)
  - [x] App watermark
  - [x] Save as image
  - [x] Share to social media (WhatsApp, Instagram, Facebook, X, Telegram, Messenger, and any app through More)
  - [x] Copy text to clipboard
  - [ ] Check the picture and the direct share to each app on real devices (the card is drawn off screen, and iOS and Android differ)
  - [ ] Share a whole collection (the same sheet, with a collection card) -->
<!-- - [x] **PDF Export:**
  - [x] Export entire collections (pre-made and the user's own)
  - [x] Customizable content (cover page, translation, transliteration, source, notes, times to recite, one dua per page)
  - [x] Print-ready formatting (A4, page numbers, app logo and name on every page)
  - [ ] Check the layout on real iOS and Android devices (see [PDF export](#pdf-export)) -->

### Special Features & Optimization
- [ ] **Month Mode System:**
  <!-- - [x] Ramadan mode detection (logic: `lib/islamic-season.ts`, `useIslamicSeason()`; no screens yet) -->
  <!-- - [x] Dhul Hijjah detection (logic only) -->
  <!-- - [x] "Is today the 1st of Ramadan or Eid" and the days until the next one (logic only) -->
  <!-- - [x] Islamic new year, Ashura, Mawlid, Isra and Mi'raj and the last 10 nights of Ramadan (logic only; no scheduled reminders yet) -->
  <!-- - [x] ±1 day Hijri date adjustment in Settings -->
  - [ ] Official start dates from the backend, updated after the moon-sighting announcement
  - [ ] Check the dates and the adjustment on a real iPhone and Android phone (the phone's calendar decides the dates)
  <!-- - [x] Ramadan and Dhul Hijjah countdown pop-up (app open and notification tap) -->
  <!-- - [x] Special occasion cards on Explore screen -->
  - [ ] **Account deletion in the backend and on the web**: make `deleteAccount()` in `lib/auth.ts` really delete the account and its data, and publish a web page where someone can request deletion (Google Play asks for its link in the Data safety form, next to the privacy policy)
  - [ ] **Privacy policy** (needed before the stores): write it, publish it as a public web page, and make the Privacy policy row in Settings > About & support open that link. It must match what the app does: duas, collections and settings stay on the phone, sign-in collects a name, email and photo, camera and photos are used to scan duas, and reminders are made on the phone
  - [ ] Real articles for the special occasion blocks
  <!-- - [x] Celebration pop-ups on the day itself (Ramadan, Dhul Hijjah, Arafah, Eid) -->
  <!-- - [x] Eid el-Kabir and Day of Arafah blocks and collections, Laylatul Qadr, two occasions at once, 3-day Eid collections -->
  <!-- - [x] Optional special collection (Ashura has none) -->
  - [ ] Check the placeholder duas of the special collections and the two Eid duas, and add celebration pop-ups for the other occasions if wanted
- [ ] **Smart Reminders:**
  <!-- - [x] Permission prompt that explains why before asking, and a message when the user says no -->
  <!-- - [x] Notification preferences screen with the daily reminder time picker -->
  <!-- - [x] Daily dua reminders (a different dua each day, tapping opens it) -->
  <!-- - [x] Special reminders: Ramadan countdown (100, 50, 30, 7, 1 days), "Ramadan Mubarak", the last 10 nights, Eid, Dhul Hijjah, Arafah and Ashura countdowns, Islamic new year, Mawlid, Isra and Mi'raj; one toggle, at most one a day, a rolling window under iOS's 64 limit, scheduled again when a setting or the Hijri adjustment changes -->
  <!-- - [x] Notification centre (bell with a badge on Home, a list kept on the device, tapping a reminder opens its dua) -->
  - [ ] Ramadan-specific reminders (pre-Iftar, suhoor, Taraweeh, Zakat al-Fitr): need prayer times
  - [ ] Daily reminder: choose a collection, or random
  - [ ] Choose which special days to be reminded about (today it is one toggle)
  - [ ] Push notification integration (backend)
- [ ] **Multi-Language Support:**
  - [ ] Translation API integration
  - [ ] Multiple language preferences
  - [ ] Auto-detect translation from OCR
- [ ] **Performance Optimization:**
  - [ ] Lazy loading for large collections
  - [ ] Image compression
  - [ ] Efficient caching strategies
  - [ ] Background sync

### Future Considerations
<!-- - [ ] Community features (share collections publicly) -->
- [ ] Offline audio downloads
- [ ] Widget support (daily dua on home screen)
<!-- - [ ] Family sharing features -->
<!-- - [x] Share duas with kindred: the share sheet (kindred grid, groups, Add by code, "Save as kindred?" the first time a person found by code is not kindred yet), sending creates pending shares (dummy data; see [Flow: shares](#flow-shares)) -->
<!-- - [ ] Receive shares: a screen for pending shares with accept and decline, the duplicate checks and the copy (the rules are already in `lib/share-rules.ts`) -->
<!-- - [ ] Manage kindred: see and edit your kindred and their groups, remove someone -->
<!-- - [x] Toasts: `useToast()`, native on Android and an in-app banner on iOS; success-only alerts replaced, share sheet messages moved to toasts (see [Toasts](#toasts)) -->
- [ ] Check toasts on a real iPhone and Android phone (the banner inside a Modal and after a modal screen closes)
- [ ] Backend for kindred, user-code lookup and shares (the lookup limit, `shares` and `user_kindred` tables)
- [ ] Prayer time integration (optional)
- [ ] Qibla direction finder
- [ ] Integration with Quran apps

## Author

- Github - [Hikmah Yousuph](https://github.com/Hikmahx)
- Email - [hikmayousuph@gmail.com](mailto:hikmayousuph@gmail.com)
- LinkedIn - [Hikmah Yousuph](https://linkedin.com/in/hikmah-yousuph)
- Website - [hikmayousuph.com](https://hikmayousuph.com)

---

**Note:** This is a personal Islamic app project aimed at helping Muslims organize and practice their daily supplications with the assistance of modern technology. The app prioritizes authentic sources and provides proper references for all duas.

**Core Values:**
- Authenticity: All duas sourced from authentic Islamic texts
- Respect: Reverent presentation of sacred content
- Accessibility: Easy to use for all age groups
- Privacy: User data protected and secured
- Offline-First: Core features work without internet

May Allah ﷻ accept this effort and make it beneficial for the Muslim community. Ameen.

---

## License

<!-- [Choose appropriate license - MIT, GPL, etc.] -->

## Acknowledgments

- Islamic scholars and references used for duas
- Dhikr and Dua app for UI inspiration
- Al Quran app for word-by-word feature inspiration
- The Muslim community for support and feedback