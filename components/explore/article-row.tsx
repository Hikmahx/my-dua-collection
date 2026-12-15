import { ArabicText } from '@/components/ui/arabic-text'
import { exploreTheme } from '@/constants/explore-theme'
import type { ExploreArticle } from '@/data'
import { useColorScheme } from '@/hooks/use-color-scheme'
import { getArticlePreview } from '@/lib/explore-utils'
import tw from '@/lib/tailwind'
import { Feather } from '@expo/vector-icons'
import { Pressable, Text, View } from 'react-native'

interface ArticleRowProps {
  article: ExploreArticle
  onPress: () => void
  /** Put the number of a Name of Allah before its title. Off in the plain list, on while searching. */
  showNumber?: boolean
}

/** Room for the number of a Name (up to 99), so the transliterations line up whatever the number. */
const NUMBER_WIDTH = 30

/**
 * One row of a topic list: title, a one-line preview, and on the right either the Arabic name
 * (Names of Allah) or a chevron (every other topic). With `showNumber`, a Name of Allah also has its
 * number (its `id`) before the title.
 */
export function ArticleRow({ article, onPress, showNumber = false }: ArticleRowProps) {
  const c = exploreTheme[useColorScheme() === 'dark' ? 'dark' : 'light']
  const isName = Boolean(article.arabic)
  const hasNumber = isName && showNumber

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole='button'
      accessibilityLabel={hasNumber ? `${article.id}. ${article.title}` : article.title}
      style={({ pressed }) => [
        tw`flex-row items-center px-[16px] py-[10px]`,
        { minHeight: 50, borderBottomWidth: 1, borderColor: c.gridLine, opacity: pressed ? 0.7 : 1 },
      ]}
    >
      <View style={tw`flex-1`}>
        <View style={tw`flex-row mb-2`}>
          {hasNumber && (
            <Text style={[tw`font-berkshire text-[16px] leading-[22px]`, { width: NUMBER_WIDTH, color: c.gold }]}>
              {article.id}
            </Text>
          )}
          <Text numberOfLines={1} style={[tw`flex-1 font-berkshire text-[16px] leading-[22px]`, { color: c.rowTitle }]}>
            {article.title}
          </Text>
        </View>
        <Text
          numberOfLines={1}
          style={[tw`font-nunito text-[10px] leading-[14px]`, { color: c.rowPreview, marginLeft: hasNumber ? NUMBER_WIDTH : 0 }]}
        >
          {getArticlePreview(article)}
        </Text>
      </View>

      {isName ? (
        <ArabicText size={26} color={c.arabic} numberOfLines={1} style={tw`ml-[12px]`}>
          {article.arabic}
        </ArabicText>
      ) : (
        <Feather name='chevron-right' size={18} color={c.chevron} style={tw`ml-[8px]`} />
      )}
    </Pressable>
  )
}
