import { ArticlePager } from '@/components/explore/article-pager'
import { useExploreContent } from '@/hooks/use-explore-content'
import { filterByTheme } from '@/lib/explore-utils'
import { useLocalSearchParams } from 'expo-router'
import { useMemo } from 'react'

/** One article of a special occasion, opened in a pager. Root-stack twin of the Explore article route. */
export default function OccasionArticleRoute() {
  const { topic: topicId, article: articleId } = useLocalSearchParams<{ topic: string; article: string }>()
  const { getTopic, getArticles } = useExploreContent()
  const topic = getTopic(topicId)
  const articles = useMemo(() => filterByTheme(topicId ? getArticles(topicId) : [], null), [topicId, getArticles])
  const initialIndex = articles.findIndex((article) => article.id === articleId)

  if (!topic || initialIndex < 0) return null
  return <ArticlePager topic={topic} articles={articles} initialIndex={initialIndex} />
}
