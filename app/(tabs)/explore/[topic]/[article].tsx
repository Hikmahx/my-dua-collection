import { ArticleScreen } from '@/components/explore/article-screen'
import { NameScreen } from '@/components/explore/name-screen'
import { useExploreContent } from '@/hooks/use-explore-content'
import { useLocalSearchParams } from 'expo-router'

/** One article of a topic. */
export default function ArticleRoute() {
  const { topic: topicId, article: articleId } = useLocalSearchParams<{ topic: string; article: string }>()
  const { getTopic, findArticle } = useExploreContent()
  const topic = getTopic(topicId)
  const article = topic ? findArticle(topic.id, articleId) : undefined

  if (!topic || !article) return null
  // only the Names of Allah have an Arabic name
  if (article.arabic) return <NameScreen name={article} />
  return <ArticleScreen topic={topic} article={article} />
}
