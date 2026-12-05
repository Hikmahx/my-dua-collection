import { useLocalizedDuas } from '@/hooks/use-localized-data'
import { DuaPickList } from '@/components/ui/dua-pick-list'
import { PickerSheet } from '@/components/ui/picker-sheet'
import { useDuaPickerSearch } from '@/hooks/use-dua-picker-search'
import { useT } from '@/hooks/use-t'
import { duaToTasbihItem, getPresetItems, type TasbihItem } from '@/lib/tasbih-utils'
import type { RootState } from '@/redux/store'
import { useMemo } from 'react'
import { useSelector } from 'react-redux'

interface TasbihDuaPickerModalProps {
  visible: boolean
  selectedId: string
  onSelect: (item: TasbihItem) => void
  onClose: () => void
}

/**
 * Bottom sheet to choose what to count. Shows the 10 preset duas (TASBIH_PRESET_IDS); typing searches
 * every dua in dua.json, whatever collection it is in.
 */
export function TasbihDuaPickerModal({
  visible,
  selectedId,
  onSelect,
  onClose,
}: TasbihDuaPickerModalProps) {
  const duas = useLocalizedDuas()
  const language = useSelector((s: RootState) => s.settings.translationLanguage)
  const t = useT()
  const { query, setQuery, results, isSearching } = useDuaPickerSearch(duas, visible)

  // Empty search box: the preset duas. Typing: every dua in the app, whatever its collection.
  const items = useMemo(
    () =>
      isSearching
        ? results.map((dua) => duaToTasbihItem(dua, language))
        : getPresetItems(duas, language),
    [isSearching, results, duas, language],
  )

  return (
    <PickerSheet
      visible={visible}
      title={t('tasbih.chooseDua')}
      onClose={onClose}
      search={{ value: query, onChangeText: setQuery, placeholder: t('tasbih.searchDuas') }}
    >
      <DuaPickList items={items} selectedId={selectedId} onSelect={onSelect} emptyMessage={t('tasbih.noDuas')} />
    </PickerSheet>
  )
}
