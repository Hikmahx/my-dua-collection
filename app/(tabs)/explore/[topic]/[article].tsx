import { ArticlePager } from '@/components/explore/article-pager'
import { isNameThemeId } from '@/constants/name-themes'
import { useExploreContent } from '@/hooks/use-explore-content'
import { filterByTheme } from '@/lib/explore-utils'
import { useLocalSearchParams } from 'expo-router'
import { useMemo } from 'react'

/**
 * One article of a topic, opened in a pager: swipe to the topic's next or previous article. Opened from a Names
 * list filtered by a theme (`theme` param), it swipes through the Names of that theme only.
 */
export default function ArticleRoute() {
  const { topic: topicId, article: articleId, theme: themeParam } = useLocalSearchParams<{ topic: string; article: string; theme?: string }>()
  const { getTopic, getArticles } = useExploreContent()
  const topic = getTopic(topicId)
  const theme = isNameThemeId(themeParam) ? themeParam : null
  const articles = useMemo(() => filterByTheme(topicId ? getArticles(topicId) : [], theme), [topicId, getArticles, theme])
  const initialIndex = articles.findIndex((article) => article.id === articleId)

  if (!topic || initialIndex < 0) return null
  return <ArticlePager topic={topic} articles={articles} initialIndex={initialIndex} />
}
