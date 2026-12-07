import type { AppLanguageCode } from '@/constants/languages'
import { es } from './es'
import { fr } from './fr'

/** The fields of one item to translate. Same shape as the item in data/, with only these fields. */
export type ItemOverlay = Record<string, unknown>

/**
 * What has translatable content: a data file (`collections` is data/collection.json, `special` data/special.json,
 * `exploreArticles`, `namesOfAllah`), the title and info of the pre-made duas in data/dua.json (`duas`; their translations
 * live in each dua), and the topics in constants/explore-topics.ts (`exploreTopics`). A new one is added here, in the
 * language folders and, when it comes from a data file, in `SOURCES` of lib/localized-data.ts.
 */
export type ContentResource = 'collections' | 'duas' | 'exploreArticles' | 'exploreTopics' | 'namesOfAllah' | 'special'

/** The translated fields of each resource, by item id. A resource or an id that is missing stays English. */
export type ContentOverlay = Partial<Record<ContentResource, Record<string, ItemOverlay>>>

/**
 * The text of the data files, per app language (English is the data itself, so it has none). To add a language:
 * create locales/content/<code>/ with the files you have translated and add it here.
 */
export const CONTENT: Partial<Record<AppLanguageCode, ContentOverlay>> = { fr, es }
