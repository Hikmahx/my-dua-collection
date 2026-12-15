import { ArticlePage } from '@/components/explore/article-page'
import { ExploreBackdrop } from '@/components/explore/explore-backdrop'
import { BackButton } from '@/components/ui/back-button'
import { HorizontalPager } from '@/components/ui/horizontal-pager'
import { ScreenHeader } from '@/components/ui/screen-header'
import { exploreTheme } from '@/constants/explore-theme'
import type { ExploreTopic } from '@/constants/explore-topics'
import { Colors } from '@/constants/theme'
import type { ExploreArticle } from '@/data'
import { useColorScheme } from '@/hooks/use-color-scheme'
import { getArticleHeading } from '@/lib/explore-utils'
import { useRouter } from 'expo-router'
import { useState } from 'react'
import { View } from 'react-native'

/** Only a few pages stay mounted at once: the 99 Names have an image each. */
const PAGES_MOUNTED = 3

interface ArticlePagerProps {
  topic: ExploreTopic
  /** Every article of the topic (all 99 Names for the Names of Allah), in order. */
  articles: ExploreArticle[]
  initialIndex: number
}

/**
 * The articles of a topic (or the 99 Names of Allah), one per page: swipe from side to side to read the
 * next or previous one. The header (back arrow and title) stays put and follows the page you are on.
 */
export function ArticlePager({ topic, articles, initialIndex }: ArticlePagerProps) {
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light'
  const router = useRouter()
  const [index, setIndex] = useState(initialIndex)
  const current = articles[Math.min(index, articles.length - 1)]

  return (
    <View style={{ flex: 1, backgroundColor: Colors[scheme].screenBody }}>
      <ScreenHeader
        title={getArticleHeading(topic, current, index + 1)}
        bottomPadding={24}
        left={<BackButton onPress={() => router.back()} color={exploreTheme[scheme].backIcon} />}
      />
      <ExploreBackdrop>
        <HorizontalPager
          data={articles}
          keyExtractor={(article) => article.id}
          initialIndex={initialIndex}
          onPageChange={setIndex}
          windowSize={PAGES_MOUNTED}
          renderPage={(article, _, width) => <ArticlePage article={article} width={width} />}
        />
      </ExploreBackdrop>
    </View>
  )
}
