import { ExploreBackdrop } from '@/components/explore/explore-backdrop'
import { BackButton } from '@/components/ui/back-button'
import { ScreenHeader } from '@/components/ui/screen-header'
import { exploreTheme } from '@/constants/explore-theme'
import { DUA_JOURNAL_TOPIC_ID } from '@/constants/explore-topics'
import { Colors } from '@/constants/theme'
import { useColorScheme } from '@/hooks/use-color-scheme'
import { useExploreContent } from '@/hooks/use-explore-content'
import { useT } from '@/hooks/use-t'
import tw from '@/lib/tailwind'
import { useRouter } from 'expo-router'
import { Text, View } from 'react-native'

/**
 * The Dua journal. For now this is only the screen frame (header with back arrow, Explore backdrop) with a
 * "coming soon" line: the lists and their lines are built here next. The title is the Explore topic's label.
 */
export function JournalScreen() {
  const isDark = useColorScheme() === 'dark'
  const c = exploreTheme[isDark ? 'dark' : 'light']
  const router = useRouter()
  const t = useT()
  const { getTopic } = useExploreContent()

  return (
    <View style={{ flex: 1, backgroundColor: Colors[isDark ? 'dark' : 'light'].screenBody }}>
      <ScreenHeader
        title={getTopic(DUA_JOURNAL_TOPIC_ID)?.label ?? ''}
        bottomPadding={16}
        left={<BackButton onPress={() => router.back()} color={c.backIcon} />}
      />

      <ExploreBackdrop>
        <View style={tw`flex-1 items-center justify-center px-[24px]`}>
          <Text style={[tw`font-nunito text-[15px] text-center`, { color: c.rowPreview }]}>{t('journal.comingSoon')}</Text>
        </View>
      </ExploreBackdrop>
    </View>
  )
}
