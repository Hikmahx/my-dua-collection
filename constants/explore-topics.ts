import type { CollectionIconKey } from '@/components/icons/collection-icons';
import type { AppLanguageCode } from '@/constants/languages';
import type { SpecialBadge, SpecialOccasion } from '@/data';
import { getContentOverlay, localizeList, perLanguage } from '@/lib/localize';
import { getLocalizedData } from '@/lib/localized-data';
import { makeT, type TFunction } from '@/locales';
import type { Href } from 'expo-router';

/**
 * What opening a topic does:
 *  - 'journal'  the Dua journal, which has its own screen (see TOPIC_SCREENS)
 *  - 'names'    the 99 Names of Allah: each row shows the Arabic name on the right
 *  - 'articles' a list of short articles: each row has a chevron
 */
export type ExploreTopicKind = 'journal' | 'names' | 'articles';

/** The id of the Dua journal topic: its screen takes its title from the topic, so the name lives in one place. */
export const DUA_JOURNAL_TOPIC_ID = 'dua-journal';

/** The kinds of topic that open their own screen instead of the article list, and the route of each. */
const TOPIC_SCREENS: Partial<Record<ExploreTopicKind, Href>> = {
  journal: `/explore/${DUA_JOURNAL_TOPIC_ID}`,
};

/** True for a topic that has its own screen (the article list is not used for it). */
export const hasOwnScreen = (topic: ExploreTopic) =>
  topic.kind in TOPIC_SCREENS;

/** Where opening a topic goes: its own screen, or the article list of the topic. */
export const getTopicHref = (topic: ExploreTopic): Href =>
  TOPIC_SCREENS[topic.kind] ?? {
    pathname: '/explore/[topic]',
    params: { topic: topic.id },
  };

export interface ExploreTopic {
  id: string;
  /** The label on the Explore grid. */
  label: string;
  iconKey: CollectionIconKey;
  kind: ExploreTopicKind;
  /** The header of the topic screen, when it differs from the grid label. */
  title?: string;
  /** Placeholder of the search box on the topic screen. */
  searchPlaceholder?: string;
  /** The topic (or topics) whose articles it lists, for a special occasion's block (see data/special.json). Default: its own id. */
  articlesTopic?: string | string[];
  /** Set on the special occasion's block while it is on (see lib/special-occasions.ts): it is shown highlighted with this label. */
  badge?: SpecialBadge;
}

/** Explore grid, in reading order (3 per row), in English. Alternating cell shades follow this order. */
export const EXPLORE_TOPICS: ExploreTopic[] = [
  {
    id: DUA_JOURNAL_TOPIC_ID,
    label: 'Dua journal',
    iconKey: 'journal',
    kind: 'journal',
  },
  {
    id: 'names-of-allah',
    label: 'Names of Allah',
    iconKey: 'star-pillars',
    kind: 'names',
    title: '99 Names of Allah',
    searchPlaceholder: 'Search by name, meaning or number',
  },
  {
    id: 'sunnah',
    label: 'Sunnah',
    iconKey: 'open-book',
    kind: 'articles',
    searchPlaceholder: 'Search sunnah',
  },
  {
    id: 'tahajjud',
    label: 'Tahajjud',
    iconKey: 'moon-sparkle',
    kind: 'articles',
    searchPlaceholder: 'Search tahajjud',
  },
  {
    id: 'hajj-umrah',
    label: 'Hajj & Umrah',
    iconKey: 'kaaba',
    kind: 'articles',
    searchPlaceholder: 'Search hajj & umrah',
  },
  {
    id: 'ramadan-fasting',
    label: 'Ramadan & other fasting',
    iconKey: 'crescent-cup',
    kind: 'articles',
    title: 'Ramadan & Fasting',
    searchPlaceholder: 'Search fasting',
  },
  {
    id: 'hijamah',
    label: 'Hijamah',
    iconKey: 'cupping-cup',
    kind: 'articles',
    searchPlaceholder: 'Search hijamah',
  },
  {
    id: 'tawakkul-yaqeen',
    label: 'Tawakkul & Yaqeen',
    iconKey: 'heart-check',
    kind: 'articles',
    searchPlaceholder: 'Search tawakkul & yaqeen',
  },
  {
    id: 'habits-life',
    label: 'Habits and Life',
    iconKey: 'checklist',
    kind: 'articles',
    searchPlaceholder: 'Search habits',
  },
];

/** Joins the ids of the occasions in the id of their block (an id with no characters a route could change). */
const BLOCK_ID_SEPARATOR = '_';

/**
 * The one Explore block of the special occasions that are on: with one occasion it is its own block, with two it is
 * "Dhul Hijjah & Arafah" and lists the articles of both (see lib/special-occasions.ts). Its id joins the occasions' ids,
 * so `getExploreTopic` can build it again from the id when its screen opens. Pass the occasions in the app language.
 */
export function specialBlock(
  occasions: readonly SpecialOccasion[],
  t: TFunction,
): ExploreTopic {
  const [first] = occasions;
  const label = occasions.map((occasion) => occasion.explore.label).join(' & ');
  const articles = occasions.flatMap(
    (occasion) => occasion.explore.articlesTopic ?? occasion.explore.id,
  );
  return {
    ...first.explore,
    id: occasions.map((occasion) => occasion.id).join(BLOCK_ID_SEPARATOR),
    label,
    searchPlaceholder: t('explore.searchNamed', { label }),
    articlesTopic: [...new Set(articles)],
    badge: first.badge,
  };
}

/** The regular topics in the app language. */
export const getExploreTopics = perLanguage((language) =>
  localizeList(EXPLORE_TOPICS, getContentOverlay(language)?.exploreTopics),
);

/** A topic by id: one of the regular topics, or the block of one or two special occasions (which opens like any other topic). */
export function getExploreTopic(
  id: string | undefined,
  language?: AppLanguageCode,
): ExploreTopic | undefined {
  const regular = getExploreTopics(language).find((topic) => topic.id === id);
  if (regular || !id) return regular;
  const { special } = getLocalizedData(language);
  const occasions = id
    .split(BLOCK_ID_SEPARATOR)
    .map((part) => special.find((occasion) => occasion.id === part));
  return occasions.every(Boolean)
    ? specialBlock(occasions as SpecialOccasion[], makeT(language))
    : undefined;
}
