import { ArticleContent } from '@/components/explore/article-content'
import { NameContent } from '@/components/explore/name-content'
import type { ExploreArticle } from '@/data'
import tw from '@/lib/tailwind'
import { ScrollView } from 'react-native'

/** Space around the card: a Name of Allah's arch gets more room than the text of an article. */
const NAME_PADDING = 8
const ARTICLE_PADDING = 16

/** One page of the ArticlePager: an article or a Name of Allah (only the Names have an Arabic name), scrolling up and down on its own. */
export function ArticlePage({ article, width }: { article: ExploreArticle; width: number }) {
  const isName = Boolean(article.arabic)

  return (
    <ScrollView
      style={{ width }}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={[tw`pb-[32px]`, { padding: isName ? NAME_PADDING : ARTICLE_PADDING }]}
    >
      {isName ? <NameContent name={article} /> : <ArticleContent article={article} />}
    </ScrollView>
  )
}
