import { getExploreTopic, type ExploreTopic } from '@/constants/explore-topics'
import type { ExploreArticle } from '@/data'
import type { AppLanguageCode } from '@/constants/languages'
import { getLocalizedData } from '@/lib/localized-data'
import { parseRichText } from '@/lib/rich-text'

/**
 * The articles of a topic, in the order of the data file. The Names of Allah have their own file. A special
 * occasion's block lists the articles of the topic (or topics) it names in `articlesTopic`.
 */
export function getArticlesOfTopic(topicId: string, language?: AppLanguageCode): ExploreArticle[] {
  const sources = [getExploreTopic(topicId, language)?.articlesTopic ?? topicId].flat()
  const { namesOfAllah, exploreArticles } = getLocalizedData(language)
  if (sources.includes('names-of-allah')) return namesOfAllah
  return exploreArticles.filter((article) => sources.includes(article.topic))
}

/**
 * The header of an article's page: a Name of Allah by its number ("12. Al Bari'"; only the Names have an Arabic name, and
 * their list is the 99 in order), any other article by the title of its topic.
 */
export function getArticleHeading(topic: ExploreTopic, article: ExploreArticle, position: number): string {
  return article.arabic ? `${position}. ${article.title.replace('-', ' ')}` : (topic.title ?? topic.label)
}

// keyed by the article itself: each language has its own article objects, so the languages never share an entry
const plainTextCache = new WeakMap<ExploreArticle, string>()

/** The article as plain text (tags removed), cached because the lists search and preview it on every keystroke. */
export function getArticleText(article: ExploreArticle): string {
  let text = plainTextCache.get(article)
  if (text === undefined) {
    text = parseRichText(article.body)
      .map((block) => block.runs.map((run) => run.text).join(''))
      .join(' ')
    plainTextCache.set(article, text)
  }
  return text
}

/** The one-line preview under a title: the meaning of a name, or the start of the article. */
export const getArticlePreview = (article: ExploreArticle) => article.meaning ?? getArticleText(article)

/** What the topic search looks at: title, Arabic name, and the preview. */
export const articleSearchFields = (article: ExploreArticle) => [
  article.title,
  article.arabic,
  getArticlePreview(article),
]
