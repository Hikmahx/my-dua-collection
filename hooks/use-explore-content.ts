import { getExploreTopic } from '@/constants/explore-topics'
import { useAppLanguage } from '@/hooks/use-localized-data'
import { findArticle, getArticlesOfTopic } from '@/lib/explore-utils'
import { useMemo } from 'react'

/** The Explore topics and articles in the app language: the screens ask this, never the language. */
export function useExploreContent() {
  const language = useAppLanguage()
  return useMemo(
    () => ({
      getTopic: (id: string | undefined) => getExploreTopic(id, language),
      getArticles: (topicId: string) => getArticlesOfTopic(topicId, language),
      findArticle: (topicId: string, articleId: string) => findArticle(topicId, articleId, language),
    }),
    [language],
  )
}
