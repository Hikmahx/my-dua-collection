import { ExploreBackdrop } from '@/components/explore/explore-backdrop'
import { BackButton } from '@/components/ui/back-button'
import { ScreenHeader } from '@/components/ui/screen-header'
import { exploreTheme } from '@/constants/explore-theme'
import { Colors } from '@/constants/theme'
import { useColorScheme } from '@/hooks/use-color-scheme'
import tw from '@/lib/tailwind'
import { useRouter } from 'expo-router'
import type { ReactNode } from 'react'
import { ScrollView, View } from 'react-native'

interface ArticleLayoutProps {
  title: string
  /** Space around the card. */
  padding?: number
  children: ReactNode
}

/** The shell of an article and of a Name of Allah: header with back arrow, backdrop and scrolling body. */
export function ArticleLayout({ title, padding = 16, children }: ArticleLayoutProps) {
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light'
  const router = useRouter()

  return (
    <View style={{ flex: 1, backgroundColor: Colors[scheme].screenBody }}>
      <ScreenHeader
        title={title}
        bottomPadding={24}
        left={<BackButton onPress={() => router.back()} color={exploreTheme[scheme].backIcon} />}
      />
      <ExploreBackdrop>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[tw`pb-[32px]`, { padding }]}>
          {children}
        </ScrollView>
      </ExploreBackdrop>
    </View>
  )
}
