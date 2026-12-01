import { DuaPickRow } from '@/components/ui/dua-pick-row'
import { useTasbihColors } from '@/hooks/use-tasbih-colors'
import type { TasbihItem } from '@/lib/tasbih-utils'
import tw from '@/lib/tailwind'
import { FlatList, Text } from 'react-native'

interface DuaPickListProps {
  items: TasbihItem[]
  /** The id of the chosen dua. Leave out when picking one only acts on it (no tick). */
  selectedId?: string
  onSelect: (item: TasbihItem) => void
  /** Shown when `items` is empty. */
  emptyMessage: string
}

/** The list inside a `PickerSheet` that picks one dua (the Tasbih "Choose a dua" and the collection's "Edit a dua"). */
export function DuaPickList({ items, selectedId, onSelect, emptyMessage }: DuaPickListProps) {
  const c = useTasbihColors()

  return (
    <FlatList
      data={items}
      keyExtractor={(item) => item.id}
      keyboardShouldPersistTaps='handled'
      contentContainerStyle={tw`px-[16px] pb-[24px]`}
      ListEmptyComponent={
        <Text style={[tw`font-nunito text-[14px] text-center mt-[24px]`, { color: c.translation }]}>{emptyMessage}</Text>
      }
      renderItem={({ item }) => (
        <DuaPickRow item={item} selected={item.id === selectedId} onPress={() => onSelect(item)} />
      )}
    />
  )
}
