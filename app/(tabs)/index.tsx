import { useT } from '@/hooks/use-t'
import { NotificationBell } from '@/components/notifications/notification-bell'
import { CollectionCard } from '@/components/ui/collection-card'
import { FeaturedDuaBanner } from '@/components/ui/featured-dua-banner'
import { FilterMenu } from '@/components/ui/filter-menu'
import { TabSelector } from '@/components/ui/tab-selector'
import { useCollections } from '@/hooks/use-collections'
import { getDuasInCollection } from '@/lib/collection-utils'
import { useColorScheme } from '@/hooks/use-color-scheme'
import { formatReference, getTranslation } from '@/lib/dua-utils'
import tw from '@/lib/tailwind'
import type { FilterMenuAnchor, FilterMenuSection } from '@/lib/types'
import { isBuiltInDuaId } from '@/redux/reducers/duasSlice'
import { setTheme } from '@/redux/reducers/settingsSlice'
import { RootState } from '@/redux/store'
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons'
import { useRouter } from 'expo-router'
import { useCallback, useMemo, useRef, useState } from 'react'
import { Pressable, ScrollView, Text, useWindowDimensions, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useDispatch, useSelector } from 'react-redux'

const SIDE_MARGIN = 30
const GRID_GAP = 10
const FEATURED_DUA_ID = '1'

export default function HomeScreen() {
  const colorScheme = useColorScheme()
  const isDark = colorScheme === 'dark'
  const router = useRouter()
  const t = useT()
  const { width } = useWindowDimensions()

  // Responsive grid: 2 columns on phones, 3 on large phones/small tablets, 4 on big tablets.
  // Content is capped and centred so it doesn't stretch edge-to-edge on tablets.
  const columns = width >= 900 ? 4 : width >= 600 ? 3 : 2
  const contentWidth = Math.min(width, 840) - SIDE_MARGIN * 2
  const cardWidth = Math.floor((contentWidth - GRID_GAP * (columns - 1)) / columns)

  const [activeTab, setActiveTab] = useState('all')

  const dispatch = useDispatch()
  const duas = useSelector((state: RootState) => state.duas.items)
  const theme = useSelector((state: RootState) => state.settings.theme)
  const language = useSelector((state: RootState) => state.settings.translationLanguage)
  const featuredDua = duas.find((d) => d.id === FEATURED_DUA_ID)
  const { collections, userCollections } = useCollections()

  // Filter / settings dropdown (opens under the header icon)
  const filterButtonRef = useRef<View>(null)
  const [menuAnchor, setMenuAnchor] = useState<FilterMenuAnchor | null>(null)
  const [menuOpen, setMenuOpen] = useState(false)

  const openMenu = useCallback(() => {
    filterButtonRef.current?.measureInWindow((x, y, width, height) => {
      setMenuAnchor({ x, y, width, height })
      setMenuOpen(true)
    })
  }, [])

  // Add new sections here as more options arrive (sort, filter by type, ...)
  const menuSections: FilterMenuSection[] = [
    {
      id: 'appearance',
      title: t('appearance.title'),
      options: [
        {
          id: 'dark',
          label: t('appearance.dark'),
          icon: 'weather-night',
          selected: theme === 'dark',
          onSelect: () => dispatch(setTheme('dark')),
        },
        {
          id: 'light',
          label: t('appearance.light'),
          icon: 'white-balance-sunny',
          selected: theme === 'light',
          onSelect: () => dispatch(setTheme('light')),
        },
      ],
    },
  ]

  const tabs = [
    { label: t('home.allTab'), id: 'all' },
    { label: t('home.myCollectionsTab'), id: 'my-collections' },
    { label: t('home.preMadeTab'), id: 'pre-made' },
  ]

  // Build collection list with counts; filter by tab
  const collectionsWithCounts = useMemo(() => {
    return collections.map((col) => {
      const inCollection = getDuasInCollection(col.id, duas, userCollections)
      return {
        ...col,
        count: inCollection.length,
        hasUserCreated: !!col.isUserCreated || inCollection.some((d) => !isBuiltInDuaId(d.id)),
        allPreMade: !col.isUserCreated && inCollection.every((d) => isBuiltInDuaId(d.id)),
      }
    })
  }, [collections, userCollections, duas])

  const filteredCollections = useCallback(() => {
    if (activeTab === 'all') return collectionsWithCounts
    if (activeTab === 'my-collections')
      return collectionsWithCounts.filter((c) => c.hasUserCreated)
    if (activeTab === 'pre-made')
      return collectionsWithCounts.filter((c) => c.allPreMade && c.count > 0)
    return collectionsWithCounts
  }, [activeTab, collectionsWithCounts])

  const handleAddDua = useCallback(() => {
    router.push('/modal')
  }, [router])

  const textColor = isDark ? 'text-white' : 'text-dark-text'

  return (
    <SafeAreaView
      edges={['top']}
      style={tw`flex-1 ${isDark ? 'bg-deep-bg' : 'bg-light-bg'}`}
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 120, alignItems: 'center' }}
      >
        <View style={{ width: contentWidth }}>
          {/* Header */}
          <View style={tw`flex-row items-center justify-between min-h-[30px] mb-[22px] pt-[8px]`}>
            <Text style={tw`font-nunito-extrabold text-[21px] ${textColor}`}>
              {t('tabs.home')}
            </Text>
            <View style={tw`flex-row items-center`}>
              <View style={tw`mr-[20px]`}>
                <NotificationBell color={isDark ? '#FFFFFF' : '#11181C'} />
              </View>
              <Pressable
                ref={filterButtonRef}
                hitSlop={12}
                style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
                onPress={openMenu}
              >
                <MaterialCommunityIcons
                  name='tune-variant'
                  size={26}
                  color={isDark ? '#FFFFFF' : '#11181C'}
                />
              </Pressable>
            </View>
          </View>

          {/* Featured banner */}
          {featuredDua && (
            <FeaturedDuaBanner
              title={featuredDua.title}
              arabicText={featuredDua.arabicText}
              translation={getTranslation(featuredDua, language)}
              reference={formatReference(featuredDua)}
            />
          )}

          {/* Dua Collection section */}
          <View style={tw`flex-row items-center justify-between mt-[34px] mb-[30px]`}>
            <Text style={tw`font-nunito text-[14px] ${textColor}`}>
              {t('home.duaCollection')}
            </Text>
            <TabSelector
              tabs={tabs}
              activeTab={activeTab}
              onTabChange={setActiveTab}
            />
          </View>

          {/* Collections grid (2 columns, 10pt gap) */}
          <View style={[tw`flex-row flex-wrap`, { gap: GRID_GAP }]}>
            {filteredCollections().length > 0 ? (
              filteredCollections().map((col) => (
                <View key={col.id} style={{ width: cardWidth }}>
                  <CollectionCard
                    title={col.name}
                    count={col.count}
                    iconKey={col.iconKey}
                    onPress={() =>
                      router.push({ pathname: '/collection/[id]', params: { id: col.id } })
                    }
                  />
                </View>
              ))
            ) : (
              <View style={tw`w-full py-8`}>
                <Text
                  style={tw`text-center font-nunito ${isDark ? 'text-light-grayish-text-muted' : 'text-dark-grayish-text'}`}
                >
                  {t('home.noCollections')}
                </Text>
              </View>
            )}
          </View>
        </View>
      </ScrollView>

      <FilterMenu
        visible={menuOpen}
        anchor={menuAnchor}
        sections={menuSections}
        onClose={() => setMenuOpen(false)}
      />

      {/* Floating Add Button */}
      <View style={tw`absolute right-[28px] bottom-[24px]`}>
        <Pressable
          onPress={handleAddDua}
          style={({ pressed }) => [
            tw`w-[50px] h-[50px] rounded-full bg-dark-emerald items-center justify-center`,
            {
              opacity: pressed ? 0.8 : 1,
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 3 },
              shadowOpacity: 0.25,
              shadowRadius: 6,
              elevation: 6,
            },
          ]}
        >
          <Feather name='plus' size={26} color='#F3F3F3' />
        </Pressable>
      </View>
    </SafeAreaView>
  )
}
