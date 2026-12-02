import { DuaListRow } from '@/components/dua-list/dua-list-row'
import { FilterChip } from '@/components/search/filter-chip'
import { MultiSelectSheet } from '@/components/search/multi-select-sheet'
import { BackButton } from '@/components/ui/back-button'
import { ScreenHeader } from '@/components/ui/screen-header'
import { SearchField } from '@/components/ui/search-field'
import { DUA_ROW_GAP, SEARCH_LIST_ID } from '@/constants/dua-config'
import { useDuaListColors } from '@/hooks/use-dua-list-colors'
import { useCollections } from '@/hooks/use-collections'
import { useDuaSearchFilters } from '@/hooks/use-dua-search-filters'
import { useSearch } from '@/hooks/use-search'
import { useT } from '@/hooks/use-t'
import { getCollectionIdsOfDua } from '@/lib/collection-utils'
import { duaSourceSearchFields } from '@/lib/dua-utils'
import { infoToPlainText } from '@/lib/rich-text'
import type { FacetKey } from '@/lib/dua-search'
import tw from '@/lib/tailwind'
import type { Dua } from '@/redux/reducers/duasSlice'
import type { RootState } from '@/redux/store'
import { useRouter } from 'expo-router'
import { useCallback, useMemo, useState } from 'react'
import { FlatList, Pressable, ScrollView, Text, View } from 'react-native'
import { useSelector } from 'react-redux'

const ItemSeparator = () => <View style={{ height: DUA_ROW_GAP }} />

/**
 * Search across every dua (built-in, added, shared): a search box that looks at titles, Arabic,
 * transliteration, translations, tags, notes, collection names, surah and hadith names, plus dropdown filters for collection,
 * tag, source and origin. Text and filters combine. Tapping a result opens the Dua screen, which swipes
 * through the results.
 */
export function SearchScreen() {
  const c = useDuaListColors()
  const router = useRouter()
  const t = useT()
  const duas = useSelector((state: RootState) => state.duas.items)
  const { facets, filtered, activeCount, toggle, clear, clearAll } = useDuaSearchFilters(duas)
  const { userCollections, getName } = useCollections()

  // the text of every dua, worked out once instead of on every key press
  const searchFields = useMemo(
    () =>
      new Map(
        duas.map((dua) => [
          dua.id,
          [
            ...duaSourceSearchFields(dua),
            dua.info ? infoToPlainText(dua.info) : undefined,
            ...getCollectionIdsOfDua(dua, userCollections).map((id) => getName(id)),
          ],
        ]),
      ),
    [duas, userCollections, getName],
  )
  const getFields = useCallback((dua: Dua) => searchFields.get(dua.id) ?? [], [searchFields])
  const { query, setQuery, results, isSearching } = useSearch(filtered, getFields)
  const [openKey, setOpenKey] = useState<FacetKey | null>(null)
  const openFacet = facets.find((facet) => facet.key === openKey)

  return (
    <View style={{ flex: 1, backgroundColor: c.background }}>
      <ScreenHeader
        title={t('search.title')}
        subtitle={t('list.duaCount', { count: results.length })}
        bottomPadding={7}
        left={<BackButton onPress={() => router.back()} color={c.icon} />}
        right={null}
      />

      <SearchField
        value={query}
        onChangeText={setQuery}
        placeholder={t('search.placeholder')}
        autoFocus
        style={tw`mx-[16px] mt-[12px]`}
      />

      <View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          keyboardShouldPersistTaps='handled'
          contentContainerStyle={tw`px-[16px] py-[12px] items-center`}
        >
          {facets.map((facet) => (
            <FilterChip
              key={facet.key}
              label={facet.label}
              count={facet.selectedIds.length}
              onPress={() => setOpenKey(facet.key)}
            />
          ))}
          {activeCount > 0 && (
            <Pressable onPress={clearAll} hitSlop={8} accessibilityRole='button' style={tw`px-[8px] py-[6px]`}>
              <Text style={[tw`font-nunito-semibold text-[13px]`, { color: c.accent }]}>{t('search.clearAll')}</Text>
            </Pressable>
          )}
        </ScrollView>
      </View>

      <FlatList
        data={results}
        keyExtractor={(dua) => dua.id}
        keyboardShouldPersistTaps='handled'
        keyboardDismissMode='on-drag'
        showsVerticalScrollIndicator={false}
        ItemSeparatorComponent={ItemSeparator}
        contentContainerStyle={tw`px-[16px] pb-[24px]`}
        renderItem={({ item, index }) => (
          <DuaListRow
            dua={item}
            index={index}
            showCollections
            onPress={() =>
              router.push({
                pathname: '/dua/[id]',
                params: { id: item.id, list: SEARCH_LIST_ID, ids: results.map((dua) => dua.id).join(',') },
              })
            }
          />
        )}
        ListEmptyComponent={
          <Text style={[tw`font-nunito text-[14px] text-center mt-[32px]`, { color: c.muted }]}>
            {isSearching || activeCount > 0 ? t('list.noDuasFound') : t('search.noDuas')}
          </Text>
        }
      />

      {openFacet && (
        <MultiSelectSheet
          visible
          title={openFacet.label}
          options={openFacet.options}
          selectedIds={openFacet.selectedIds}
          onToggle={(id) => toggle(openFacet.key, id)}
          onClear={() => clear(openFacet.key)}
          onClose={() => setOpenKey(null)}
        />
      )}
    </View>
  )
}
