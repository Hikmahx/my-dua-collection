import { useLocalizedDuas } from '@/hooks/use-localized-data'
import { useT } from '@/hooks/use-t'
import { useToday } from '@/hooks/use-today'
import { useScreenInsets } from '@/hooks/use-screen-insets'
import { useResponsive } from '@/hooks/use-responsive'
import { NotificationBell } from '@/components/notifications/notification-bell'
import { SyncBanner } from '@/components/sync/sync-banner'
import { CollectionCard, COLLECTION_CARD_HEIGHT } from '@/components/ui/collection-card'
import { CollectionGrid } from '@/components/ui/collection-grid'
import { DoneButton } from '@/components/ui/done-button'
import { AppearanceMenuButton } from '@/components/ui/appearance-menu-button'
import { FeaturedDuaBanner } from '@/components/ui/featured-dua-banner'
import { ReorderableGrid } from '@/components/ui/reorderable-grid'
import { TabSelector } from '@/components/ui/tab-selector'
import { themeColors } from '@/constants/theme-colors'
import { useCollectionCards } from '@/hooks/use-collection-cards'
import { COLLECTION_GRID_GAP, useCollectionGrid } from '@/hooks/use-collection-grid'
import { reorderScrollViewProps, useReorderScroll } from '@/hooks/use-drag-reorder'
import { useManageMenuSection } from '@/hooks/use-manage-menu-section'
import { useReorderMenuOption } from '@/hooks/use-reorder-menu-option'
import { useSpecialOccasions } from '@/hooks/use-special-occasions'
import { useSearchMenuSection } from '@/hooks/use-search-menu-section'
import { useColorScheme } from '@/hooks/use-color-scheme'
import { featuredDuaOfTheDay } from '@/lib/daily-dua'
import { formatReference, getTranslation } from '@/lib/dua-utils'
import tw from '@/lib/tailwind'
import { setCollectionOrder } from '@/redux/reducers/collectionsSlice'
import { RootState } from '@/redux/store'
import { Feather } from '@expo/vector-icons'
import { useRouter } from 'expo-router'
import { useCallback, useMemo, useState } from 'react'
import { Pressable, Text, View } from 'react-native'
import Animated from 'react-native-reanimated'
import { useDispatch, useSelector } from 'react-redux'

export default function HomeScreen() {
  const colorScheme = useColorScheme()
  const isDark = colorScheme === 'dark'
  const router = useRouter()
  const dispatch = useDispatch()
  const t = useT()
  const insets = useScreenInsets()
  const { isXs } = useResponsive()

  const { columns, contentWidth, cardWidth } = useCollectionGrid()

  const [activeTab, setActiveTab] = useState('all')
  const [reordering, setReordering] = useState(false)
  const [dragging, setDragging] = useState(false)
  const scroll = useReorderScroll()

  const duas = useLocalizedDuas()
  const language = useSelector((state: RootState) => state.settings.translationLanguage)
  // the dua of the day (the same one as the daily reminder: the takbir on Eid, the salawat on Fridays), or the next one that is a good length for the banner
  const today = useToday()
  const hijriAdjustment = useSelector((state: RootState) => state.settings.hijriAdjustment)
  const featuredDua = useMemo(() => featuredDuaOfTheDay(new Date(), duas, hijriAdjustment), [duas, today, hijriAdjustment])
  // The collections of the special occasions that are on (Ramadan, Dhul Hijjah...) are pinned to the first place: they
  // always come first, and while reordering they cannot be dragged and nothing can be dropped before them.
  const { cards, pinned, pinnedIds } = useCollectionCards()
  const { bannerIconKey } = useSpecialOccasions()
  const searchSection = useSearchMenuSection()
  const reorderOption = useReorderMenuOption(() => setReordering(true))
  const manageSection = useManageMenuSection([reorderOption])

  const tabs = [
    { label: t('home.allTab'), id: 'all' },
    { label: t('home.myCollectionsTab'), id: 'my-collections' },
    { label: t('home.preMadeTab'), id: 'pre-made' },
  ]

  // Reordering arranges every collection, so it ignores the tabs
  const visibleCollections = useMemo(() => {
    if (reordering || activeTab === 'all') return cards
    if (activeTab === 'my-collections') return cards.filter((c) => c.hasUserCreated)
    if (activeTab === 'pre-made') return cards.filter((c) => c.allPreMade && c.count > 0)
    return cards
  }, [reordering, activeTab, cards])

  const handleAddDua = useCallback(() => {
    router.push('/modal')
  }, [router])

  const textColor = isDark ? 'text-white' : 'text-dark-text'
  const mutedColor = isDark ? 'text-light-grayish-text-muted' : 'text-dark-grayish-text'

  return (
    <View style={[tw`flex-1 ${isDark ? 'bg-deep-bg' : 'bg-light-bg'}`, { paddingTop: insets.top }]}>
      <Animated.ScrollView
        {...reorderScrollViewProps(scroll, dragging)}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 120, alignItems: 'center' }}
      >
        <View style={{ width: contentWidth }}>
          {/* Header */}
          <View style={tw`flex-row items-center justify-between min-h-[30px] mb-[22px] pt-[8px]`}>
            <Text style={tw`font-nunito-extrabold text-[21px] ${textColor}`}>
              {t('tabs.home')}
            </Text>
            {reordering ? (
              <DoneButton onPress={() => setReordering(false)} color={themeColors.brightGold} />
            ) : (
              <View style={tw`flex-row items-center`}>
                <View style={tw`mr-[20px]`}>
                  <NotificationBell color={isDark ? '#FFFFFF' : '#11181C'} />
                </View>
                <AppearanceMenuButton extraSections={[searchSection, manageSection]} />
              </View>
            )}
          </View>

          {/* Not backed up (signed in) or worth backing up (guest): see components/sync/sync-banner.tsx.
              Kept in its own wrapper so it can never affect the featured card below it. */}
          {!reordering && (
            <View collapsable={false}>
              <SyncBanner />
            </View>
          )}

          {/* Featured banner, in its own wrapper so its layout is independent of the backup reminder */}
          <View collapsable={false}>
            {featuredDua && (
              <FeaturedDuaBanner
                title={featuredDua.title}
                arabicText={featuredDua.arabicText}
                translation={getTranslation(featuredDua, language)}
                reference={formatReference(featuredDua)}
                artIconKey={bannerIconKey}
              />
            )}
          </View>

          {/* Dua Collection section */}
          <View style={tw`flex-row items-center justify-between mt-[34px] ${reordering ? 'mb-[8px]' : 'mb-[30px]'}`}>
            {/* a shorter title on a small screen, so the tabs keep the room they need */}
            <Text numberOfLines={1} style={tw`flex-1 mr-[8px] font-nunito text-[14px] ${textColor}`}>
              {t(isXs ? 'home.duaCollectionShort' : 'home.duaCollection')}
            </Text>
            {reordering ? null : <TabSelector tabs={tabs} activeTab={activeTab} onTabChange={setActiveTab} />}
          </View>

          {reordering ? (
            <>
              <Text style={tw`font-nunito text-[11px] leading-[14px] mb-[22px] ${mutedColor}`}>
                {pinned.length > 0 ? t('home.reorderHintPinned', { name: pinned[0].name }) : t('home.reorderHint')}
              </Text>
              {/* Collections grid while reordering: any collection can be dragged, except the pinned ones */}
              <ReorderableGrid
                items={visibleCollections}
                columns={columns}
                itemWidth={cardWidth}
                itemHeight={COLLECTION_CARD_HEIGHT}
                gap={COLLECTION_GRID_GAP}
                lockedCount={pinnedIds.length}
                scroll={scroll}
                onDraggingChange={setDragging}
                onReorder={(ids) => dispatch(setCollectionOrder(ids))}
                getLabel={(col) => col.name}
                renderItem={(col) => <CollectionCard {...col} title={col.name} />}
              />
            </>
          ) : (
            /* Collections grid (2 columns, 10pt gap) */
            <CollectionGrid items={visibleCollections} cardWidth={cardWidth} emptyMessage={t('home.noCollections')} />
          )}
        </View>
      </Animated.ScrollView>

      {/* Floating Add Button */}
      {!reordering && (
        <View style={tw`absolute right-[28px] bottom-[24px]`}>
          <Pressable
            onPress={handleAddDua}
            style={({ pressed }) => [
              tw`w-[50px] h-[50px] rounded-full bg-dark-emerald items-center justify-center`,
              {
                opacity: pressed ? 0.8 : 1,
              },
              { boxShadow: '0px 3px 6px rgba(0,0,0,0.25)' },
            ]}
          >
            <Feather name='plus' size={26} color='#F3F3F3' />
          </Pressable>
        </View>
      )}
    </View>
  )
}
