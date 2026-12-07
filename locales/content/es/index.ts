import type { ContentOverlay } from '../index'
import collections from './collection.json'
import duas from './dua.json'
import exploreArticles from './explore_articles.json'
import exploreTopics from './explore_topics.json'
import namesOfAllah from './names_of_allah.json'
import special from './special.json'

/** The Spanish text of the data files. Only the fields to translate, by id; anything missing stays English. */
export const es: ContentOverlay = { collections, duas, exploreArticles, exploreTopics, namesOfAllah, special }
