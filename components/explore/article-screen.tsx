import { ArticleLayout } from '@/components/explore/article-layout'
import { RichText } from '@/components/ui/rich-text'
import { exploreTheme } from '@/constants/explore-theme'
import type { ExploreTopic } from '@/constants/explore-topics'
import type { ExploreArticle } from '@/data'
import { useColorScheme } from '@/hooks/use-color-scheme'
import tw from '@/lib/tailwind'
import { Text, View } from 'react-native'

interface ArticleScreenProps {
  topic: ExploreTopic
  article: ExploreArticle
}

/** One short article: the topic in the header, then the title and the text. Names of Allah use NameScreen. */
export function ArticleScreen({ topic, article }: ArticleScreenProps) {
  const isDark = useColorScheme() === 'dark'
  const c = exploreTheme[isDark ? 'dark' : 'light']

  return (
    <ArticleLayout title={topic.title ?? topic.label}>
      <View
        style={[
          tw`rounded-[16px] px-[18px] py-[20px]`,
          { backgroundColor: c.card, borderWidth: 1, borderColor: c.gridLine },
        ]}
      >
        <Text style={[tw`font-berkshire text-[24px] leading-[32px]`, { color: c.rowTitle }]}>{article.title}</Text>

        <View style={{ height: 1, backgroundColor: c.gridLine, marginVertical: 16 }} />

        <RichText html={article.body} color={c.bodyText} size={15} />
      </View>
    </ArticleLayout>
  )
}
