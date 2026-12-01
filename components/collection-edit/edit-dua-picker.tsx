import { DuaPickList } from '@/components/ui/dua-pick-list'
import { PickerSheet } from '@/components/ui/picker-sheet'
import { useDuaPickerSearch } from '@/hooks/use-dua-picker-search'
import { useT } from '@/hooks/use-t'
import { duaToTasbihItem } from '@/lib/tasbih-utils'
import type { Dua } from '@/redux/reducers/duasSlice'
import type { RootState } from '@/redux/store'
import { useMemo } from 'react'
import { useSelector } from 'react-redux'

interface EditDuaPickerProps {
  visible: boolean
  /** The duas that can be edited: the ones the user added (pre-made duas are read only). */
  duas: Dua[]
  onSelect: (dua: Dua) => void
  onClose: () => void
}

/** "Choose a dua to edit": a bottom sheet listing the editable duas of the collection, with a search box. */
export function EditDuaPicker({ visible, duas, onSelect, onClose }: EditDuaPickerProps) {
  const t = useT()
  const language = useSelector((state: RootState) => state.settings.translationLanguage)
  const { query, setQuery, results, isSearching } = useDuaPickerSearch(duas, visible)

  const items = useMemo(() => results.map((dua) => duaToTasbihItem(dua, language)), [results, language])

  return (
    <PickerSheet
      visible={visible}
      title={t('editDuaPicker.title')}
      onClose={onClose}
      search={{ value: query, onChangeText: setQuery, placeholder: t('list.searchPlaceholder') }}
    >
      <DuaPickList
        items={items}
        onSelect={(item) => {
          const dua = results.find((candidate) => candidate.id === item.id)
          if (dua) onSelect(dua)
        }}
        emptyMessage={isSearching ? t('list.noDuasFound') : t('editDuaPicker.empty')}
      />
    </PickerSheet>
  )
}
