import { TasbihDuaLines } from '@/components/tasbih/tasbih-dua-lines'
import { PickRow } from '@/components/ui/pick-row'
import type { TasbihItem } from '@/lib/tasbih-utils'

interface DuaPickRowProps {
  item: TasbihItem
  selected: boolean
  onPress: () => void
}

/** One dua in a picker: the compact title, Arabic and translation lines in a selectable row. */
export function DuaPickRow({ item, selected, onPress }: DuaPickRowProps) {
  return (
    <PickRow selected={selected} onPress={onPress}>
      <TasbihDuaLines item={item} />
    </PickRow>
  )
}
