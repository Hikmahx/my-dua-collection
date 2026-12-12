import { ArticleListScreen } from '@/components/explore/article-list-screen'
import { hasOwnScreen } from '@/constants/explore-topics'
import { useExploreContent } from '@/hooks/use-explore-content'
import { useLocalSearchParams } from 'expo-router'

/** The list of a topic's articles (or the 99 Names of Allah). The Dua journal has its own screen. */
export default function TopicScreen() {
  const { topic: topicId } = useLocalSearchParams<{ topic: string }>()
  const { getTopic } = useExploreContent()
  const topic = getTopic(topicId)

  if (!topic || hasOwnScreen(topic)) return null
  return <ArticleListScreen topic={topic} />
}
