import { CollectionCard } from '@/components/ui/collection-card'
import type { CollectionCardItem } from '@/hooks/use-collection-cards'
import { COLLECTION_GRID_GAP } from '@/hooks/use-collection-grid'
import { useColorScheme } from '@/hooks/use-color-scheme'
import tw from '@/lib/tailwind'
import { useRouter } from 'expo-router'
import { Text, View } from 'react-native'

interface CollectionGridProps {
  items: CollectionCardItem[]
  cardWidth: number
  emptyMessage: string
}

/** The grid of collection cards. Tapping a card opens the collection. */
export function CollectionGrid({ items, cardWidth, emptyMessage }: CollectionGridProps) {
  const router = useRouter()
  const isDark = useColorScheme() === 'dark'

  return (
    <View style={[tw`flex-row flex-wrap`, { gap: COLLECTION_GRID_GAP }]}>
      {items.length > 0 ? (
        items.map((col) => (
          <View key={col.id} style={{ width: cardWidth }}>
            <CollectionCard {...col} title={col.name} onPress={() => router.push({ pathname: '/collection/[id]', params: { id: col.id } })} />
          </View>
        ))
      ) : (
        <View style={tw`w-full py-8`}>
          <Text style={tw`text-center font-nunito ${isDark ? 'text-light-grayish-text-muted' : 'text-dark-grayish-text'}`}>{emptyMessage}</Text>
        </View>
      )}
    </View>
  )
}
