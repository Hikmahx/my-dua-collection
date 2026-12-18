import { ArticleListScreen } from '@/components/explore/article-list-screen'
import { hasOwnScreen } from '@/constants/explore-topics'
import { useExploreContent } from '@/hooks/use-explore-content'
import { useLocalSearchParams } from 'expo-router'

/**
 * The article list of a special occasion, opened from the Special occasions screen. It lives in the root stack
 * (not inside the Explore tab), so back returns to Special occasions and the Explore tab is left alone.
 */
export default function OccasionTopicScreen() {
  const { topic: topicId } = useLocalSearchParams<{ topic: string }>()
  const { getTopic } = useExploreContent()
  const topic = getTopic(topicId)

  if (!topic || hasOwnScreen(topic)) return null
  return <ArticleListScreen topic={topic} section='occasion' />
}
