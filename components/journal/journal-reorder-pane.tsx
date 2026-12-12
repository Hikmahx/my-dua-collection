import { JournalHint } from '@/components/journal/journal-hint'
import { ReorderableList } from '@/components/ui/reorderable-list'
import { useJournalColors } from '@/hooks/use-journal-colors'
import { useT } from '@/hooks/use-t'
import tw from '@/lib/tailwind'
import type { ReactNode } from 'react'
import { View } from 'react-native'

interface JournalReorderPaneProps<T extends { id: string }> {
  items: T[]
  onReorder: (ids: string[]) => void
  getLabel: (item: T) => string
  rowHeight: number
  emptyMessage: string
  /** One row: draw its background and put `handle` (the grip) where it belongs. `last` is true for the final row. */
  renderRow: (item: T, last: boolean, handle: ReactNode) => ReactNode
}

/** The reordering view of a Dua journal screen: the hint and a drag list of same-height rows. */
export function JournalReorderPane<T extends { id: string }>({ items, onReorder, getLabel, rowHeight, emptyMessage, renderRow }: JournalReorderPaneProps<T>) {
  const c = useJournalColors()
  const t = useT()
  return (
    <View style={tw`flex-1`}>
      <JournalHint text={t('list.reorderHint')} />
      <View style={tw`flex-1 mt-[12px]`}>
        <ReorderableList
          items={items}
          onReorder={onReorder}
          getLabel={getLabel}
          handleColor={c.handle}
          rowHeight={rowHeight}
          rowGap={0}
          emptyMessage={emptyMessage}
          emptyColor={c.muted}
          renderRow={(item, index, handle) => renderRow(item, index === items.length - 1, handle)}
        />
      </View>
    </View>
  )
}
