import { GoldButton } from '@/components/ui/gold-button'
import { PickerSheet } from '@/components/ui/picker-sheet'
import { PickRow } from '@/components/ui/pick-row'
import { useSearch } from '@/hooks/use-search'
import { useT } from '@/hooks/use-t'
import { useTasbihColors } from '@/hooks/use-tasbih-colors'
import type { FacetOption } from '@/lib/dua-search'
import tw from '@/lib/tailwind'
import { useEffect, useMemo } from 'react'
import { FlatList, Pressable, Text, View } from 'react-native'

/** Lists longer than this get a search box. Shorter ones are shown in a sheet that fits them. */
const SEARCHABLE_FROM = 8

const optionFields = (option: FacetOption) => [option.label]

type Row = { type: 'header'; title: string } | { type: 'option'; option: FacetOption }

interface MultiSelectSheetProps {
  visible: boolean
  title: string
  options: FacetOption[]
  selectedIds: string[]
  onToggle: (id: string) => void
  onClear: () => void
  onClose: () => void
}

/**
 * Bottom sheet where several options can be ticked (the Tasbih picker's look). Options with a `group`
 * are listed under its heading. "Clear" unticks everything, "Done" closes.
 */
export function MultiSelectSheet({
  visible,
  title,
  options,
  selectedIds,
  onToggle,
  onClear,
  onClose,
}: MultiSelectSheetProps) {
  const c = useTasbihColors()
  const t = useT()
  const searchable = options.length >= SEARCHABLE_FROM
  const { query, setQuery, results } = useSearch(options, optionFields)

  useEffect(() => {
    if (!visible) setQuery('')
  }, [visible, setQuery])

  const rows = useMemo(() => {
    const out: Row[] = []
    let group: string | undefined
    for (const option of results) {
      if (option.group && option.group !== group) out.push({ type: 'header', title: option.group })
      group = option.group
      out.push({ type: 'option', option })
    }
    return out
  }, [results])

  return (
    <PickerSheet
      visible={visible}
      title={title}
      onClose={onClose}
      height={searchable ? '78%' : 'auto'}
      search={searchable ? { value: query, onChangeText: setQuery, placeholder: t('search.filterOptions') } : undefined}
    >
      <FlatList
        data={rows}
        extraData={selectedIds}
        keyExtractor={(row) => (row.type === 'header' ? `header-${row.title}` : row.option.id)}
        keyboardShouldPersistTaps='handled'
        showsVerticalScrollIndicator={false}
        contentContainerStyle={tw`px-[16px]`}
        renderItem={({ item }) =>
          item.type === 'header' ? (
            <Text style={[tw`font-nunito-bold text-[12px] uppercase mt-[4px] mb-[8px] ml-[4px]`, { color: c.caption }]}>
              {item.title}
            </Text>
          ) : (
            <PickRow selected={selectedIds.includes(item.option.id)} onPress={() => onToggle(item.option.id)}>
              <View style={tw`flex-row items-center justify-between`}>
                <Text style={[tw`flex-1 font-nunito-semibold text-[15px]`, { color: c.text }]}>{item.option.label}</Text>
                <Text style={[tw`font-nunito text-[12px] ml-[12px]`, { color: c.caption }]}>{item.option.count}</Text>
              </View>
            </PickRow>
          )
        }
        ListEmptyComponent={
          <Text style={[tw`font-nunito text-[14px] text-center mt-[24px]`, { color: c.caption }]}>
            {t('list.noDuasFound')}
          </Text>
        }
      />

      <View style={tw`flex-row items-center px-[16px] pt-[8px] pb-[24px]`}>
        <Pressable
          onPress={onClear}
          disabled={selectedIds.length === 0}
          hitSlop={8}
          accessibilityRole='button'
          style={[tw`px-[12px] py-[10px] mr-[8px]`, { opacity: selectedIds.length === 0 ? 0.4 : 1 }]}
        >
          <Text style={[tw`font-nunito-semibold text-[14px]`, { color: c.text }]}>{t('search.clear')}</Text>
        </Pressable>
        <GoldButton label={t('common.done')} onPress={onClose} style={tw`flex-1`} />
      </View>
    </PickerSheet>
  )
}
