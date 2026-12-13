import { BackButton } from '@/components/ui/back-button'
import { CollectionGrid } from '@/components/ui/collection-grid'
import { ScreenHeader } from '@/components/ui/screen-header'
import { SearchField } from '@/components/ui/search-field'
import { useCollectionCards, type CollectionCardItem } from '@/hooks/use-collection-cards'
import { useCollectionGrid } from '@/hooks/use-collection-grid'
import { useDuaListColors } from '@/hooks/use-dua-list-colors'
import { useSearch } from '@/hooks/use-search'
import { useT } from '@/hooks/use-t'
import tw from '@/lib/tailwind'
import { useRouter } from 'expo-router'
import { ScrollView, View } from 'react-native'

const getFields = (collection: CollectionCardItem) => [collection.name]

/** Search the collections by name: the same cards as Home, narrowed as you type. */
export function CollectionSearchScreen() {
  const c = useDuaListColors()
  const router = useRouter()
  const t = useT()
  const { cards } = useCollectionCards()
  const { contentWidth, cardWidth } = useCollectionGrid()
  const { query, setQuery, results } = useSearch(cards, getFields)

  return (
    <View style={{ flex: 1, backgroundColor: c.background }}>
      <ScreenHeader
        title={t('search.collectionsTitle')}
        subtitle={t('search.collectionCount', { count: results.length })}
        bottomPadding={7}
        left={<BackButton onPress={() => router.back()} color={c.icon} />}
        right={null}
      />

      <SearchField
        value={query}
        onChangeText={setQuery}
        placeholder={t('search.collectionsPlaceholder')}
        autoFocus
        style={tw`mx-[16px] mt-[12px]`}
      />

      <ScrollView
        keyboardShouldPersistTaps='handled'
        keyboardDismissMode='on-drag'
        showsVerticalScrollIndicator={false}
        contentContainerStyle={tw`items-center py-[16px]`}
      >
        <View style={{ width: contentWidth }}>
          <CollectionGrid items={results} cardWidth={cardWidth} emptyMessage={t('home.noCollections')} />
        </View>
      </ScrollView>
    </View>
  )
}
