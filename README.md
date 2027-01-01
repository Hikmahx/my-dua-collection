# My Dua Collection App
![app screens](/public/readme/my-dua-collection.png)

A mobile app for organizing, finding and practicing Islamic supplications (duas) and dhikr, built with React Native and Expo. It ships with a library of duas, works offline, and has dark and light themes.

> This is the overview. The full specification, design system, data model and complete to-do list are in [README_COMPREHENSIVE.md](README_COMPREHENSIVE.md).

## Table of Contents

- [Overview](#overview)
  - [Introduction](#introduction)
  - [Features](#features)
- [Screens & Functionality](#screens--functionality)
  - [Splash Screen](#splash-screen)
  - [Home](#home)
  - [Add a Dua](#add-a-dua)
  - [Collection](#collection)
  - [Bookmark](#bookmark)
  - [Explore](#explore)
  - [Tasbih](#tasbih)
  - [Share](#share)
  - [Notifications](#notifications)
  - [Settings](#settings)
  - [Dark and Light Mode](#dark-and-light-mode)
- [Architecture](#architecture)
- [Getting Started](#getting-started)
- [Built With](#built-with)
- [To Do](#to-do)
- [Documentation](#documentation)
- [Author](#author)

---

## Overview

### Introduction

My Dua Collection helps Muslims keep their daily supplications in one place. Duas are grouped into collections (a dua can belong to several), shown with their Arabic text, transliteration and translation, and referenced to the Quran or hadith they come from. The focus is on **a clean, distraction-free reading experience**, **fast search that understands Arabic**, and **a dhikr counter that is pleasant to use**.

### Features

Users can currently:

- Browse the pre-made collections (Quranic Duas, Morning, Evening, Tahajjud, The Power of..., After Prayer and Dhikr) on the Home screen, filter them with the All, My Collections and Pre-made tabs, and read a featured dua.
- Open a collection to see its duas in a numbered list, each with its source (for example `Al-Baqarah · 2:201`).
- Filter a collection, or the favorites, by one surah or hadith name.
- Search duas by title, transliteration, Arabic (without needing the diacritics), translation, tag (such as "forgiveness" or "istighfar"), or surah and hadith name.
- Search **all** duas from one screen (Home filter icon > **Search all duas**) and narrow the results with dropdown filters for collection, tag, source (surah or hadith) and origin (built-in, added by you, written by AI, from a picture, shared with you).
- See the favorite duas together with the collections each one belongs to.
- Add a dua by hand (title, Arabic, translation, 1 to 5 tags, collections, and an optional source and reference) and keep it on the device.
- Share a dua: send it to your **kindred** (the people you share with, in groups like Family, Friends, Mosque and Classmates) or to someone by their user code, or turn it into a beautiful card (Arabic, transliteration, translation, source and the app's watermark) to save as an image, copy as text, or send to WhatsApp, Instagram, Facebook, X, Telegram, Messenger and more.
- Receive shares: the **Shared with you** inbox (in **Settings > Sharing**) lists the duas and collections sent to you, with **Accept** and **Decline**. Accepting copies the item into your library after a duplicate check. Manage your **kindred** (change groups, remove, add by code) and see what you **sent** and how it was answered.
- Reminders: a daily dua at the time you choose and special reminders for Ramadan (the countdown, "Ramadan Mubarak" and the last ten nights), Eid, Dhul Hijjah, Arafah, Ashura, the Islamic new year, Mawlid and Isra and Mi'raj, with a notification centre that keeps what was sent and lists shares (someone sent you something, someone accepted what you sent). The daily dua is sent as a phone notification but not listed there, see `KINDS_NOT_IN_CENTRE` in `constants/reminder-config.ts`.
- Count dhikr with the Tasbih: a progress ring, targets of 33, 100 or any custom number, sound and vibration feedback, and a shake when the target is reached.
- Read the full dua being counted and switch to another one, from 10 presets or a search across every dua.
- Browse the Explore topics and search them.
- Switch between dark and light mode, and have the choice remembered.
- Use everything without a connection, because the duas ship with the app.

---

## Screens & Functionality

> The images below are the app's screen designs. They are kept in `public/readme/`.

### Splash Screen

<p align="center">
  <img src="public/readme/splash.png" width="260" alt="Splash screen with the prayer-mat artwork and the beads logo" />
</p>

- A plain `#00212E` native splash, so there is no white flash when the app opens.
- An animated splash with the prayer-mat artwork then fades out once the fonts, saved theme, duas and Tasbih state have loaded.
- The artwork is an SVG scaled to cover any screen size.

---

### Home

<p align="center">
  <img src="public/readme/home.png" width="260" alt="Home screen with the featured dua and the collections grid" />
</p>

- Featured dua banner with the Arabic, translation and reference. It shows the same dua of the day as the daily reminder (the takbir of Eid on each of the 3 days of Eid el-Fitr and Eid el-Adha, the  salawat on Fridays, and Eid wins when both fall on one day), or the next one in the rotation when that dua's Arabic is too short or too long for the card (10 to 35 Arabic letters (I made research and the shortest quranic dua is 10 letter), `constants/daily-dua-config.ts`). The dua of the day only comes from duas that have both a source and a reference, and only from the collections listed in `DAILY_DUA_COLLECTION_IDS` in the same file (Quranic Duas, Dhikr, Morning, Evening, Tahajjud and After Prayer), so collections added later, such as death, travel or daily life, are never picked until they are listed there.
- Tabs: All, My Collections and Pre-made.
- Collections grid (2 columns on phones, 3 or 4 on larger screens) with an icon and the dua count on every card.
- **Reorder** (in the filter icon's dropdown, under **Manage**): arrange the collections your way. The tabs go away so every collection is shown; press and hold any card, drag it to a new place, then tap **Done**. The grid scrolls by itself near the top and bottom of the screen, and each move is saved right away (the order is kept on the device). A collection pinned for a special occasion stays first and cannot be moved or pushed down.
- **Special occasions:** while Ramadan, Laylatul Qadr, Eid el-Fitr (3 days), Dhul Hijjah (its first 10 days), Arafah, Eid el-Kabir (3 days), the six days of Shawwal (4 to 30 Shawwal, after Eid), Ashura is on (the seasons and single days show from 2 days before; Laylatul Qadr, Arafah and the Eids only on their own days), one occasion's collection is pinned in the first place with a gold border and a pin (it cannot be dragged, and nothing can be dropped before it), and the featured dua banner shows the occasion's icon instead of the mosque. With two occasions on, the later one's collection is pinned. Ashura has no collection, only its Explore block. The six days of Shawwal use the same duas and icon as Ramadan, with the Arabic numeral six (`arabic-six`) as their Explore icon. On any other day Home is as usual. See [Special occasions](README_COMPREHENSIVE.md#special-occasions).
- Tapping a collection opens it.
- A "+" button opens the add-dua modal. A new dua must go into at least one of *your* collections (pre-made ones are read only and are never listed, and there is no default "General"); a "+" pill at the end of the collection pills opens the New collection dialog (a name and an icon) to create a new collection. A new collection is only made together with the dua: cancelling or a failed save creates nothing. Transliteration is optional.
- On a dua's screen, the **+** in the bottom bar opens a **Save to collection** sheet: tick one or more of your collections, or tap **New collection**, then **Done**. Nothing changes until Done, and a collection that would be left with no duas is deleted (after asking), because a collection cannot exist without a dua.
- A dua's screen shows the title, source, Arabic, transliteration and translation, and under them an **Insight** box with the dua's `info` (a thin accent line on its left). A dua with no `info` has no box. The bottom bar has **+** (save to collection), the heart (favorite), the counter, **share** and **copy** (puts the dua's text on the clipboard and shows a "Text copied" toast).
- The filter icon opens a dropdown with a **Search** section (**Search collections**, which finds a collection by name, and **Search all duas**, which opens the [Search screen](#search)), a **Manage** section (**Reorder**) and the **Appearance** section (Dark or Light) beneath them.

### Search

- **Search collections** (in the Home filter menu, above Search all duas) shows the Home collection cards and narrows them by name as you type. Tapping a card opens the collection.
- **Search all duas** is opened from the same menu. It looks through every dua: built-in, added by you, written by AI, from a picture and shared with you.
- One search box finds duas by title, transliteration, Arabic, translation, tag, notes, collection name, or surah and hadith name. Every word you type has to match somewhere, so "yunus forgiveness" works even when the two words are in different places.
- Under it, four dropdown filters: **Collection**, **Tag**, **Source** (surahs in Quran order, then hadith collections) and **Origin**. Each opens a sheet where you can tick several values, with the number of duas next to each; long lists get their own search box. A filter with ticks shows how many (for example "Tag · 2"), and **Clear all** resets them.
- Within one filter any ticked value matches; across filters a dua must match every filter that has something ticked. The text search works on what is left.
- Tapping a result opens the dua, and you can swipe to the next result.

---

### Add a Dua

<p align="center">
  <img src="public/readme/add-dua.png" width="260" alt="Choose how to add a dua: upload an image, AI generated or manual" />
</p>

- The "+" button offers three ways to add a dua: Upload Image, AI generated Dua and Manual. **Upload Image** (camera or gallery) and **AI generated Dua** have their screens and fill in the Manual form like an autofill, with an "Auto-filled" tag on each field and an "Are you sure?" before the source they filled in is changed. The text reading and the AI itself need the backend, so until `EXPO_PUBLIC_API_URL` is set they return a sample dua. With the backend set, both need you to be signed in. See [Adding Duas](README_COMPREHENSIVE.md#adding-duas).
- The form takes a title, the Arabic text, a translation, 1 to 5 tags (the words people search by, such as `forgiveness`), the collections it belongs to (yours only, at least one), and an optional source and reference.
- The reference is checked: Quran references look like `21:87` or `11:39-42` and the surah number must be 114 or less.
- Saved duas are stored on the device and the collection counts update straight away.

---

### Collection

<p align="center">
  <img src="public/readme/collection.png" width="260" alt="The Quranic Duas collection as a numbered list" />
</p>

- Header with a back arrow, the collection name, a count such as "11 duas", a search icon and a filter icon.
- One numbered row per dua with its title and source line.
- **Export as PDF** (an **Export** section at the bottom of the same menu, under Appearance) opens a dialog where you choose what goes in the PDF: cover page, translation, transliteration, source, notes and "Times to recite", and whether every dua gets its own page. The PDF is made on the device (no backend), named after the collection in lowercase with hyphens (`quranic-duas.pdf`), and **Export PDF** saves it on the device, in a folder you pick with the system folder picker (Downloads, Files, iCloud Drive...). On web it opens the browser's print dialog, where **Save as PDF** saves it. See [PDF export](README_COMPREHENSIVE.md#pdf-export).
- **Edit collection** (in the same menu, only for collections you made; pre-made ones are read only) opens a bottom sheet with six choices:
  - **Reorder duas**: shows a grip on every row; press and hold it, drag the row to a new place, then tap **Done**. Each move is saved right away.
  - **Add duas**: opens the add-dua sheet, and the new dua goes into this collection. If you pick existing duas that are already in the collection you chose, they are skipped, the message counts only the ones that really joined, and if none did you are told they are already there.
  - **Edit a dua**: pick one of the duas you added to this collection (pre-made duas are read only) and change it in the same form used to add duas. The change shows in every collection the dua is in. People you already shared it with keep their own copy.
  - **Select duas**: tick the duas you want out of this collection. Two buttons appear under the list:
    - **Remove N duas from collection** takes them out of this collection only (asks "Are you sure?" first). A dua you added must stay in at least one collection, so if one is only here you are asked to add it to another collection first, or to remove it permanently.
    - **Permanently remove N duas everywhere** (shown only when you ticked duas you added) deletes them from the app, Favorites and every collection. It lists what will happen (other collections affected, collections that would be left empty and deleted, pre-made duas that only leave this collection) and asks you to type **yes** before the red button works. Pre-made duas are never deleted. People you already shared with keep their own copies.
    If you tick every dua, the collection is deleted too (a collection cannot be empty).
  - **Edit name and icon**: change the name (it cannot be empty or already used, ignoring capitals and extra spaces) and the icon, in the same dialog used to create a collection.
  - **Delete collection**: asks first, then deletes the collection and returns to Home. The duas stay in the dua library. If a dua you added is in no other collection, deleting is refused with a message (a dua you added must stay in at least one collection): add it to another collection first, or remove it permanently.
- **Search** opens under the header and finds duas by title, transliteration, Arabic, translation, or surah and hadith name. It ignores Arabic diacritics, apostrophes and hyphens, so "ali imran" finds "Ali 'Imran".
- **Filter** (the filter icon menu) has one section for what is found in this collection: Filter (with Surah and Hadith groups) when there are both, or just Surah or Hadith when there is only one. Pick one, and tap it again to clear it. The section has a maximum height and scrolls when the list is long. A gold dot shows a filter is on.

---

### Bookmark

- Lists every favorite dua in the same design as a collection.
- Small pills show which collections each dua belongs to (two at most, then "+N").
- The same search and scrollable surah and hadith filter as the Collection screen.
- Saving a dua with a bookmark button comes with the dua detail view, which is next.

---

### Explore

<p align="center">
  <img src="public/readme/explore.png" width="260" alt="Explore screen with the 3x3 topics grid" />
</p>

- Search the Names by transliteration, Arabic, meaning or number (type "12" to jump to the 12th Name).
- Filter the Names by theme: a row of theme chips under the search box scrolls sideways: **All**, then 15 themes (Istighfar, Mercy, Rizq, Protection, Guidance, Jannah, Gratitude, Love, Closeness, Patience, Wisdom, Justice, Power, Elevation, Creativity). Tap one to see only the Names in that theme (one theme at a time: tapping another switches to it), tap it again or **All** to remove the filter. The chosen chip is highlighted and kept in view, the chips are smaller on phones under 420 wide (`isCompact`), and search works inside the filtered list.
- The numbers of the Names show only while you search or filter.
- Each Name of Allah opens its own screen: the Arabic name in an arch, its meaning and explanation, and a sample dua with a **Source** button (Yaqeen Institute). Names without a sample dua show only the explanation.
- Swipe from side to side to move to the next or previous Name of Allah, or the next or previous article of any other topic. The header follows the page you are on. Opened from a theme filter, swiping stays within that theme's Names.
- A 3x3 grid of topics (Dua journal, Names of Allah, Sunnah, Tahajjud, Hajj & Umrah, Ramadan & other fasting, How & when to make Dua, Tawakkul & Yaqeen, Habits and Life) that fills the space between the search bar and the tab bar. Sunnah also holds the Duha and Ishraq prayers, and Habits and Life holds the Hijamah articles.
- Search filters the topics by name.
- Each theme has its own pattern background and icon boxes.
- While a special occasion is on, one block takes the middle cell with a gold border and a small label ("This season" for Ramadan and Dhul Hijjah, "Special occasion" for the others). It takes the place of the topic it replaces (Ramadan replaces "Ramadan & other fasting", Dhul Hijjah replaces "Hajj & Umrah"), or of the last topic when there is none, so the grid always has 9 blocks. With two occasions on at once the title has both names ("Dhul Hijjah & Arafah", "Ramadan & Laylatul Qadr").
- The Dua journal tile opens its own screen (`app/(tabs)/explore/dua-journal.tsx`): up to 10 lists, each a bullet list of the user's own duas, with create, rename, delete, reorder, copy and share. It replaced the Ask DuaAI chat, which was removed.
- The other topic screens are still to build.

---

### Tasbih

<p align="center">
  <img src="public/readme/tasbih.png" width="260" alt="Tasbih counter with the progress ring and targets" />
</p>

- A large circle: tap anywhere on it to count. A gold arc fills towards the target.
- Targets of 33 and 100, or a custom number from 1 to 99,999. Changing the target asks first when there is a count to lose.
- Reset with a confirmation.
- Sound and vibration toggles. Every tap gives a light tick, and reaching the target gives a stronger vibration, a chime and a shake of the circle, for the target and the next two taps.
- Tap the Arabic text to read the full dua (title, Arabic, transliteration, translation) and choose **Change dua**: 10 presets, or a search across every dua. Changing the dua resets the count, after a confirmation.
- Count, target, dua and the two toggles are saved and restored when the app reopens.

---

### Share

- The share icon on a dua opens a sheet like Instagram's: search with a **groups** icon at the top, your kindred in a scrolling grid, and a row at the bottom that scrolls sideways with **Save image, Card, WhatsApp, Instagram, Facebook, X, Telegram, Messenger** and **More**. Every dua, and every collection you made, can be sent to kindred.
- Pick people (or a whole group) and tap **Send**: each gets a pending share. Not in your list yet? **Add by code**: type their user code (`bg 7k3m` works), confirm who it is, and choose **Save as kindred?** (Yes keeps them, No is a one-off share).
- The **card** is a picture at least 4:5, in three styles (Emerald, Night, Cream), with the Arabic in your chosen font, the app's watermark, and switches for transliteration, translation and source. The **Card** button shows a preview.
- A whole **collection** can be sent to your kindred too: **Share collection** in the menu of the Collection screen (only for collections you made) opens a sheet with the kindred picker only. The picture, copied text and app buttons are for a single dua; a collection has none of them.
- Everything uses dummy people from `data/` until the backend exists.
- Needs a development build for the direct share to each app and for saving to photos on Android; in Expo Go the apps open the system share sheet instead. See [Share Features](README_COMPREHENSIVE.md#share-features).

---

### Receive shares and kindred

- **Shared with you** opens from **Settings > Sharing** (right after Notifications; its subtitle says how many are waiting).
- Each pending share shows who sent it, a preview and **Accept** / **Decline**. Decline changes nothing in your library. Accepting a **dua** asks for a collection (one of yours, or a new one) and checks whether that collection already holds a dua with the same source and reference (choose another collection, or add it anyway). Accepting a **collection** checks its name; on a duplicate you pick another name (`Morning (2)` is suggested) and keep both.
- **Manage kindred** (Settings > Sharing, or the people icon in the inbox): your kindred A to Z with their groups. Tap one to change their groups or remove them; the **+** adds someone by their user code.
- **Sent shares** lists what you sent, grouped as Pending, Accepted and Declined, the latest 10 of each (`SENT_SHARES_PER_STATUS` in `constants/share-config.ts`), so the list never grows into a year of history. Older shares are kept, just not listed.
- Everything reads and writes the `kindred` slice (saved on the device), so it works with the dummy data in `data/`. Try it as the sample user: two shares are waiting (the collection `Dhikr` from Maryam, and the dua `Upon Waking` from Omar). See [Receiving shares](README_COMPREHENSIVE.md#receiving-shares-and-managing-kindred).

---

### Notifications

- **Settings > Notification preferences** has the daily reminder with a time picker, the Special reminders toggle, a banner to allow notifications, and a button that sends a test notification. The same toggles are on the Settings tab.
- Turning a reminder on first explains why the app wants to send notifications, then asks the system. If the answer is no, a message offers **Open settings**.
- The **daily reminder** is about a different dua each day, taken only from duas with a source and a reference, in the collections in `DAILY_DUA_COLLECTION_IDS` (`constants/daily-dua-config.ts`; the Home banner uses the same list), on **each of the 3 days of Eid** (Eid el-Fitr and Eid el-Adha) always the takbir of Eid (`eid-takbir`, `EID_DUA_ID` in `constants/daily-dua-config.ts`; the days are the Eid windows in `data/special.json` and follow the Hijri date adjustment), and on **Fridays** always the full salawat (`dhikr-salawat-ibrahimiyyah`, set in `FRIDAY_DUA_ID` in the same file; the short form `dhikr-salawat` is a separate dua). Eid wins over Friday. Eid el-Adha counts as 3 days (10 to 12 Dhul Hijjah); to also use the takbir on the 13th, the last day of tashreeq, change `toDay` of `eid-al-adha` in `data/special.json` from 12 to 13 (this also extends the Eid el-Adha occasion on Home and Explore). Tapping the reminder opens that dua. **Special reminders** (one toggle) are the Ramadan countdown, "Ramadan Mubarak", the odd nights of the last ten of Ramadan, Eid, Dhul Hijjah, Arafah and Ashura countdowns, the Islamic new year, Mawlid and Isra and Mi'raj, at most one a day. They follow the Hijri date adjustment in Settings.
- **Pop-ups:** on the Ramadan and Dhul Hijjah countdown days, a pop-up ("Ramadan is near, 7 days until Ramadan") opens when the app opens, even with notifications off, once for each day. On the day itself (Ramadan, Dhul Hijjah, Arafah, Eid) a celebration pop-up ("Eid Mubarak!") opens the same way. Tapping the notification of such a day opens the same pop-up. **Explore Related Topics** goes to Explore, **Not now** closes it.
- The **bell** on the Home header opens the notification centre: what has been sent, newest first, with the number unread on the bell. The daily dua is not listed there, only the special reminders and the shares (someone sent you a dua, collection or list; someone accepted what you sent). Tap one to open it (a dua, Shared with you or Sent shares), or mark all as read or clear them.
- Everything is scheduled on the phone (`expo-notifications`), so it works offline. The daily reminders are scheduled two weeks ahead and topped up whenever the app opens. Use a development build to test (Expo Go on Android no longer includes `expo-notifications`, so reminders are switched off there and nothing is logged); see [Smart Reminders](README_COMPREHENSIVE.md#smart-reminders).

---

### Settings

- The tab is a placeholder for now.
- **App language** (Language & translation) switches the app's own text and the pre-made content (collections, articles, Names of Allah, special occasions) between English, French and Spanish. The translation language only decides which translation of a dua is shown. Run `npm run check:translations` to see what a language is missing.
- Dark and light mode can already be switched from the filter icon on the Home, Explore, Tasbih, Collection and Bookmark screens.
- Without signing in, the user shows as Guest until they change their name or avatar on the profile screen (saved on the device only).
- Signed in, the profile screen has **Sign out** and **Delete account**. Delete account asks "Delete your account?" (it deletes the account, the user code, and the kindred and shares, and cannot be undone; the duas and collections on the phone stay), then signs out. It tells the user when the deletion fails and keeps them signed in. Sign out removes your added duas, collections, favorites and Dua journal from the phone (they stay in your account) and warns if some changes have not been synced.

---

### Dark and Light Mode

- Dark is the default, with deep teal and gold accents.
- The choice is saved on the device and restored on launch.
- Colors are defined once per screen for both modes, on top of a shared palette.

---

## Architecture

- **Data** — the duas live in `data/dua.json` (36 duas, including 19 dhikr and 2 for Eid) and always load from there; `data/data.json` is the entry point that lists every data file (see the Data folder section in `README_COMPREHENSIVE.md`). The copy saved on the device (`duas`) keeps only what the user changed: the ids of the favorite duas and the duas they added. `dua.json` holds no user state, so it has no `isFavorite`; favorites will be `user_favorites` rows.
- **State** — Redux Toolkit slices for duas, settings and the Tasbih, persisted with AsyncStorage (the Tasbih saves are debounced so fast tapping does not hammer storage).
- **Routing** — Expo Router: the five tabs, plus `collection/[id]` for a collection, `search-collections` for searching the collections, `search` for searching all duas and `modal` for adding a dua.
- **Shared parts** — one `ScreenHeader`, one `SearchField`, and one list screen (`DuaListScreen`) that both the Collection and Bookmark screens use.
- **Search and filter** — a single `useSearch` hook for every search box, and `useSourceFilter` for the surah and hadith filter (one menu section with a maximum height: Filter, Surah or Hadith). The Search screen adds `useDuaSearchFilters` (state) over `lib/dua-search.ts` (pure: one definition per filter), and the Home menu's Search section comes from `useSearchMenuSection`.
- **Screen sizes** — four size classes (`xs` small phones, `sm`, `md`, `lg` tablets) in `lib/responsive.ts`; every font size is scaled by the class (`lib/font-scale.ts`, set up once in the root layout) and `useResponsive()` gives a screen the class, `isCompact` (`xs` and `sm`) and its side margin. The profile's avatar color swatches shrink to stay on one line, and the featured banner's dua title is smaller on compact screens. On Android the system font size cannot make text bigger than the design (`ANDROID_MAX_FONT_SCALE`). Insets come from `useScreenInsets`, never `useSafeAreaInsets`. See "Screen sizes and Android specifics" in README_COMPREHENSIVE.md.
- **Theming** — Tailwind classes (twrnc) with a shared color palette mirrored in code, and a theme file per screen for the colors that classes cannot reach (SVG and icon props).
- **Icons** — SVG files are the source of truth, and the React Native components are generated from them with a script, so the same icons work as collection covers, Explore topics and the collection icon picker (50 icons; the ones not drawn yet are placeholders from `@expo/vector-icons`).
- **Arabic text** — one `ArabicText` component, because Amiri's diacritics are clipped unless the line height is generous.
- **Splash** — a plain native splash, then an animated splash drawn from an SVG imported as a component.
- **Sharing** — a share sheet for a dua and one for a collection with the sheets in `components/share/` (`share-dua-sheet.tsx` for a dua, with the picture and apps row; `share-collection-sheet.tsx` for a collection, kindred only) and the state in `useShareSheet`, `useSharePicker` and `useShareCard`. The screens that receive shares and manage kindred are in `app/` (`shared-with-you`, `kindred`, `sent-shares`) with their parts in `components/shares/`, and the rules for them in `lib/shares.ts`. The card is drawn once off screen at a fixed width and photographed with `react-native-view-shot`; kindred and shares are a Redux slice (`kindred`, saved on the device) that every change goes through `useKindredActions`, so the backend replaces it in one place.
- **Reminders** — local notifications from `expo-notifications`. `lib/reminders/build-reminders.ts` (pure, tested) works out what to send, `useReminderScheduling` schedules it in a rolling window and again whenever the app opens or a setting changes, `NotificationPermissionProvider` asks for permission with an explanation first, and the `notifications` slice keeps the notification centre on the device. Share notifications are not stored there: `lib/share-notifications.ts` works them out from the shares, and the slice only remembers which were opened or cleared.
- **Crash screen** — `components/ui/error-fallback.tsx` is exported as the `ErrorBoundary` of `app/_layout.tsx`, so a screen that crashes while drawing shows "Something went wrong" with **Try again** and **Contact support** instead of a blank screen. It uses nothing from the app's providers. Errors inside button handlers and requests are not caught by it. It is also where to send crashes to a reporting service later.
- **Special occasions** — `data/special.json` defines each occasion (its Hijri days, its Explore block and its Home collection). `lib/special-occasions.ts` (pure) says which are on today and arranges the Explore grid, `useSpecialOccasions` gives the screens the result, and `useOccasionPopupPrompt` opens the countdown and celebration pop-up (`app/occasion-popup.tsx`) on their days. Settings, "Islamic calendar", has a **Special occasions** screen (`app/special-occasions.tsx`) listing every occasion of the next 12 months with its Hijri and Gregorian dates and how far away it is (`getUpcomingOccasions` in `lib/special-occasions.ts`, read through `useOccasionCalendar`); tapping one opens its Explore articles.
- **Islamic calendar** — `lib/islamic-season.ts` works out Ramadan, Dhul Hijjah, Eid, other special days (Islamic new year, Ashura, Mawlid, Isra and Mi'raj), the last 10 nights of Ramadan and the days until the next season from the phone's Umm al-Qura calendar (no API), with a ±1 day adjustment in Settings for communities that follow their own moon sighting. Screens and reminders read it through `useIslamicSeason()`.
- **Toasts** — `useToast()` shows the phone's own toast on Android and an in-app banner on iOS (`ToastProvider` in the root layout; every Modal holds a `ToastHost` because a native Modal covers the rest of the app). Alerts stay for confirmations and errors.
- **Feedback** — `expo-haptics` for vibration and `expo-audio` for the tap tick and the target chime, without pausing the user's music.

---

## Getting Started

You need Node.js and either the Expo Go app on your phone or an iOS simulator or Android emulator.

```bash
git clone https://github.com/Hikmahx/my-dua-collection.git
cd my-dua-collection
npm install
npx expo start -c --go
```

Then press `i` (iOS simulator), `a` (Android emulator) or scan the QR code with Expo Go.

- Adding a dua from a picture uses `expo-image-picker` and `expo-image-manipulator`, and the camera permission text is set in `app.json`. After pulling this change, run `npm install` and rebuild a development build (`npx expo run:android` / `run:ios`) so the permission is in the app; Expo Go already has it. To try the real backend, put `EXPO_PUBLIC_API_URL=https://your-backend` in `.env` and restart Metro.
- PDF export uses `expo-print`, `expo-sharing`, `expo-file-system` and `expo-asset`. They are in `package.json`, so `npm install` is enough; if you add them to another project, use `npx expo install expo-print expo-sharing expo-file-system expo-asset`.
- Reminders use `expo-notifications` and `@react-native-community/datetimepicker` (in `package.json`; the plugin is in `app.json`), so `npm install` is enough, but test them in a development build (`npx expo prebuild`, then `npx expo run:android` / `run:ios`).
- Sharing uses `react-native-view-shot`, `expo-media-library`, `react-native-share` and `expo-build-properties` (config plugins are in `app.json`). After pulling this change, run `npm install` and rebuild a development build (`npx expo prebuild`, then `npx expo run:android` / `run:ios`); Expo Go works too, but the apps in the share row open the system share sheet instead.
- After changing `metro.config.js` or adding a dependency, restart with `npx expo start -c` to clear the cache.
- The native splash color is set in `app.json`, so a change to it needs a development build (`npx expo prebuild`), not Expo Go.

---

### Sign-in (Google, Facebook, Apple)

Sign-in uses Supabase Auth, and the profile is kept by the [dua-api](https://github.com/Hikmahx/dua-api) backend.

1. Copy `.env.example` to `.env` and fill it in.
2. In Supabase, turn on the providers and add `myduacollection://auth-callback` under Redirect URLs.
3. Run `npm install`, then build a development build (`npx expo run:ios` or `run:android`). Expo Go will not work for sign-in.
4. Start the backend with `uvicorn app.main:app --reload --host 0.0.0.0`.

Google and Facebook open in an in-app browser. Apple uses the native iOS sheet. Library sync sends and downloads your changes, including the Dua journal. Kindred and sharing are still placeholders.

### Avatar

On Profile details, tap the avatar to open the picker (`components/profile/avatar-picker-modal.tsx`). Colors are in `constants/avatar-config.ts`. The female avatar can also wear a niqab, which hides the undercap. The male avatar has five beard styles and a moustache switch, all in the hair color. Both need a `dua-api` that accepts `avatar.niqab`, `avatar.undercap`, `avatar.beard` and `avatar.moustache`.

## Built With

- [React Native](https://reactnative.dev/) - Mobile framework
- [Expo](https://expo.dev/) (SDK 54) and [Expo Router](https://docs.expo.dev/router/introduction/) - Tooling and file-based routing
- [TypeScript](https://www.typescriptlang.org/) - Typed JavaScript
- [Redux Toolkit](https://redux-toolkit.js.org/) - State management
- [twrnc](https://github.com/jaredh159/tailwind-react-native-classnames) - Tailwind CSS for React Native
- [React Native SVG](https://github.com/software-mansion/react-native-svg) and [react-native-svg-transformer](https://github.com/kristerkari/react-native-svg-transformer) - Icons and the splash artwork
- [React Native Reanimated](https://docs.swmansion.com/react-native-reanimated/) - Animations
- [React Hook Form](https://react-hook-form.com/) - Add-a-dua form
- [AsyncStorage](https://react-native-async-storage.github.io/async-storage/) - Offline storage
- [Expo Haptics](https://docs.expo.dev/versions/latest/sdk/haptics/) and [Expo Audio](https://docs.expo.dev/versions/latest/sdk/audio/) - Tasbih feedback
- [Google Fonts](https://fonts.google.com/) - Nunito Sans, Berkshire Swash and the Arabic fonts
- [Expo Image Picker](https://docs.expo.dev/versions/latest/sdk/imagepicker/) and [Expo Image Manipulator](https://docs.expo.dev/versions/latest/sdk/imagemanipulator/) - picture of a dua (camera or gallery)
- [React Native Share](https://react-native-share.github.io/react-native-share/), [react-native-view-shot](https://github.com/gre/react-native-view-shot) and [Expo Media Library](https://docs.expo.dev/versions/latest/sdk/media-library/) - share cards (picture, save, send to apps)
- [Expo Print](https://docs.expo.dev/versions/latest/sdk/print/), [Expo Sharing](https://docs.expo.dev/versions/latest/sdk/sharing/), [Expo File System](https://docs.expo.dev/versions/latest/sdk/filesystem/) and [Expo Asset](https://docs.expo.dev/versions/latest/sdk/asset/) - PDF export of a collection
- [Figma](https://www.figma.com) - UI design

---

## To Do

<!-- - [ ] Dua detail view (open a dua from the Collection and Bookmark lists) -->
<!-- - [ ] Bookmark button to save and unsave duas -->
<!-- - [ ] Create, edit and delete collections, and sort duas -->
<!-- - [ ] Settings screen -->
- [ ] Explore topic screens and a universal search
<!-- - [ ] AI chat assistant (the Ask DuaAI chat was removed from Explore; its tile is now the Dua journal) -->
- [x] Dua journal: up to 10 lists (5 pre-made, empty) with add, rename, edit, delete, reorder, copy and share (shared lists are accepted from Shared with you)
<!-- - [x] Image upload and AI generated dua screens (the text reading, the AI and the source check need the backend) -->
- [ ] Backend for OCR, AI generation and source verification
<!-- - [ ] Audio recitations (the Dua screen's audio button was replaced by **Save to collection**; the audio button comes back when recitations exist) -->
<!-- - [x] Ramadan and Dhul Hijjah logic (`lib/islamic-season.ts`: is it Ramadan, the 1st of Ramadan, Eid, days until the next one) and the ±1 day Hijri date adjustment in Settings; no screens yet -->
<!-- - [x] Reminders: daily dua, special reminders (Ramadan countdown, "Ramadan Mubarak", last ten nights, Eid, Arafah, Ashura and more), permission flow, preferences screen and notification centre; still to check on real devices -->
<!-- - [ ] Check the reminders on real devices, and Ramadan mode screens -->
<!-- - [x] PDF export of a collection (still to check on a real iOS and Android device, see [PDF export](README_COMPREHENSIVE.md#pdf-export)) -->
<!-- - [x] Share cards and the share sheet (kindred, groups, Add by code, apps, save image, copy text); still to check on real devices -->
<!-- - [x] Toasts (success messages for add dua, collections, PDF export and the share sheet); still to check on real devices -->
<!-- - [x] Receive shares (pending shares, accept or decline), manage kindred, sent shares and sharing a whole collection; still to check on real devices -->
- [ ] Privacy policy: write it and publish it as a web page (Apple and Google both ask for a public link once the app has sign-in and a backend), then make the **Privacy policy** row in Settings > About & support open that link. It has to match what the app does: duas, collections and settings stay on the phone, sign-in collects a name, email and photo, camera and photos are used to scan duas, and reminders are made on the phone
- [ ] Backend and cloud sync

The full list is in [README_COMPREHENSIVE.md](README_COMPREHENSIVE.md#to-do).

---

## Documentation

[README_COMPREHENSIVE.md](README_COMPREHENSIVE.md) is the detailed reference: the feature specification, screen-by-screen breakdown, the dua data model, the design system and conventions (theming, icon library, search, project structure), and the full to-do list.

---

## Author

👩‍💻 **Hikmah Yousuph**
- Portfolio: [Hikmah Yousuph](https://hikmah-yousuph.vercel.app)
- GitHub: [Hikmahx](https://github.com/Hikmahx)
- Email: [hikmayousuph@gmail.com](mailto:hikmayousuph@gmail.com)
- LinkedIn: [linkedin.com/in/hikmah-yousuph](https://linkedin.com/in/hikmah-yousuph)
