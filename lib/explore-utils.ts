import { getExploreTopic, type ExploreTopic } from '@/constants/explore-topics'
import { getNameThemes, type NameThemeId } from '@/constants/name-themes'
import type { ExploreArticle } from '@/data'
import type { AppLanguageCode } from '@/constants/languages'
import { getLocalizedData } from '@/lib/localized-data'
import { parseRichText } from '@/lib/rich-text'

/**
 * The articles of a topic. A special occasion's block lists the articles of the topic (or topics) it names in
 * `articlesTopic`: first the ones that belong to those topics (`topic`, in the order the topics are named), then the
 * ones shared into them (`alsoIn`), each group in the order of the data file. An article is listed once even when it is
 * in two of the topics (as when Dhul Hijjah and Arafah are on together). The Names of Allah have their own file.
 */
export function getArticlesOfTopic(topicId: string, language?: AppLanguageCode): ExploreArticle[] {
  const sources = [getExploreTopic(topicId, language)?.articlesTopic ?? topicId].flat()
  const { namesOfAllah, exploreArticles } = getLocalizedData(language)
  if (sources.includes('names-of-allah')) return namesOfAllah
  const own = sources.flatMap((source) => exploreArticles.filter((article) => article.topic === source))
  const shared = exploreArticles.filter((article) => article.alsoIn?.some((id) => sources.includes(id)))
  return [...new Set([...own, ...shared])]
}

/**
 * The header of an article's page: a Name of Allah by its number ("12. Al Bari'"; only the Names have an Arabic name,
 * and their `id` is their number), any other article by the title of its topic.
 */
export function getArticleHeading(topic: ExploreTopic, article: ExploreArticle): string {
  return article.arabic ? `${article.id}. ${article.title.replace('-', ' ')}` : (topic.title ?? topic.label)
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

/**
 * A query that is just a number ("12") finds the Name of Allah with that number, since their ids are their numbers.
 * It is an exact match, so "1" finds Ar-Rahman and not every Name with a 1 in its number. Empty when the query
 * is not a number or no article has it (then the text search decides).
 */
export function findArticlesByNumber(articles: ExploreArticle[], query: string): ExploreArticle[] {
  const digits = query.trim()
  if (!/^\d+$/.test(digits)) return []
  const number = String(Number(digits)) // "012" is 12
  return articles.filter((article) => article.arabic && article.id === number)
}

/** The Names in the chosen theme. No theme chosen (`null`) means no filter: every Name. */
export function filterByTheme(articles: ExploreArticle[], theme: NameThemeId | null): ExploreArticle[] {
  if (theme === null) return articles
  return articles.filter((article) => getNameThemes(article.id).includes(theme))
}
