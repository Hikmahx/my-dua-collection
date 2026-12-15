import { ArticlePager } from '@/components/explore/article-pager'
import { useExploreContent } from '@/hooks/use-explore-content'
import { useLocalSearchParams } from 'expo-router'
import { useMemo } from 'react'

/** One article of a topic, opened in a pager: swipe to the topic's next or previous article. */
export default function ArticleRoute() {
  const { topic: topicId, article: articleId } = useLocalSearchParams<{ topic: string; article: string }>()
  const { getTopic, getArticles } = useExploreContent()
  const topic = getTopic(topicId)
  const articles = useMemo(() => (topicId ? getArticles(topicId) : []), [topicId, getArticles])
  const initialIndex = articles.findIndex((article) => article.id === articleId)

  if (!topic || initialIndex < 0) return null
  return <ArticlePager topic={topic} articles={articles} initialIndex={initialIndex} />
}
