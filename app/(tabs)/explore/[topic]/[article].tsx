import { ArticleScreen } from '@/components/explore/article-screen'
import { useExploreContent } from '@/hooks/use-explore-content'
import { useLocalSearchParams } from 'expo-router'

/** One article of a topic. */
export default function ArticleRoute() {
  const { topic: topicId, article: articleId } = useLocalSearchParams<{ topic: string; article: string }>()
  const { getTopic, findArticle } = useExploreContent()
  const topic = getTopic(topicId)
  const article = topic ? findArticle(topic.id, articleId) : undefined

  if (!topic || !article) return null
  return <ArticleScreen topic={topic} article={article} />
}
