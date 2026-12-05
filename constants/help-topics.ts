/** One question and answer of the Help screen (app/help.tsx). Plain English, in the order they are shown. */
export interface HelpTopic {
  id: string
  question: string
  answer: string
}

export const HELP_TOPICS: HelpTopic[] = [
  {
    id: 'add-dua',
    question: 'How do I add a dua?',
    answer:
      'Tap the + button on Home. You can upload a picture, have a dua written for you, or add it by hand. A new dua goes into at least one of your own collections.',
  },
  {
    id: 'new-collection',
    question: 'How do I make my own collection?',
    answer:
      'Open any dua and tap the + in the bottom bar, then choose New collection. You can also create one while adding a dua.',
  },
  {
    id: 'reorder-collections',
    question: 'How do I change the order of my collections?',
    answer:
      'On Home, tap the filter icon and choose Reorder. Press and hold a collection, drag it to a new place, then tap Done. During a special occasion its collection stays first.',
  },
  {
    id: 'edit-collection',
    question: 'How do I edit a collection or remove duas?',
    answer:
      'Open a collection you made, tap the menu and choose Edit collection. You can reorder, add or edit duas, or select duas to remove. The pre-made collections are read only.',
  },
  {
    id: 'share',
    question: 'How do I share a dua?',
    answer:
      'Tap the share icon on a dua. Pick people from your kindred, or add someone with their user code, and tap Send. You can also save it as a picture card or copy the text.',
  },
  {
    id: 'kindred',
    question: 'What is a kindred?',
    answer:
      'The people you share with, kept in groups such as Family, Friends, Mosque and Classmates. Manage them in Settings > Sharing.',
  },
  {
    id: 'tasbih',
    question: 'How do I count dhikr?',
    answer:
      'Open the Tasbih tab and tap to count. Choose a target of 33, 100 or your own number, and pick which dua you are counting from the presets or by searching.',
  },
  {
    id: 'pdf',
    question: 'Can I print or export a collection?',
    answer:
      'Yes. Open the collection, tap the menu and choose Export as PDF. You choose what goes in it, such as the translation, transliteration and source.',
  },
  {
    id: 'reminders',
    question: 'Why did I not get a reminder?',
    answer:
      'Go to Settings > Notifications and check that notifications are allowed and that the daily or special reminders are on. Also check the notification settings of your phone for this app. Reminders are made on your phone, so they do not need internet.',
  },
  {
    id: 'hijri-date',
    question: 'The Hijri date is a day off. What can I do?',
    answer:
      'Moon sighting can differ by a day. In Settings > Islamic calendar, use Hijri date adjustment to move the dates by one day. This also moves the special occasions and their reminders.',
  },
  {
    id: 'special-occasions',
    question: 'What are the special occasion cards?',
    answer:
      'For Ramadan, Laylatul Qadr, Dhul Hijjah, Arafah, the Eids, Ashura and a few other days, Explore shows a block with a gold border and Home pins a collection for it. They appear shortly before the occasion and go away afterwards.',
  },
  {
    id: 'offline',
    question: 'Does the app work without internet?',
    answer:
      'Mostly. The duas are in the app, so you can read, search, count and add duas by hand without a connection. Adding a dua from a picture, having one written for you, and sending or receiving duas with your kindred need internet.',
  },
  {
    id: 'backup',
    question: 'Are my own duas backed up?',
    answer:
      'Not yet. The duas and collections you add are saved on this phone only, so deleting the app deletes them.',
  },
  {
    id: 'appearance',
    question: 'How do I switch between dark and light mode?',
    answer: 'Tap the filter icon at the top of Home, Explore, Tasbih or a collection and choose Dark or Light under Appearance.',
  },
]
