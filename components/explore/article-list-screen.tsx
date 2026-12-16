import { ArticleRow } from '@/components/explore/article-row'
import { ExploreBackdrop } from '@/components/explore/explore-backdrop'
import { NameThemeFilterButton, NameThemeFilterPanel } from '@/components/explore/name-theme-filter'
import { BackButton } from '@/components/ui/back-button'
import { ScreenHeader } from '@/components/ui/screen-header'
import { SearchField } from '@/components/ui/search-field'
import { exploreTheme } from '@/constants/explore-theme'
import type { ExploreTopic } from '@/constants/explore-topics'
import { Colors } from '@/constants/theme'
import { useColorScheme } from '@/hooks/use-color-scheme'
import { useNameThemeFilter } from '@/hooks/use-name-theme-filter'
import { useSearch } from '@/hooks/use-search'
import { useT } from '@/hooks/use-t'
import { articleSearchFields, findArticlesByNumber } from '@/lib/explore-utils'
import tw from '@/lib/tailwind'
import { useRouter } from 'expo-router'
import { useExploreContent } from '@/hooks/use-explore-content'
import { useMemo, useState } from 'react'
import { FlatList, Text, View } from 'react-native'

/**
 * A topic's list: back arrow, title, search box and one row per article. The Names of Allah use
 * the same screen; their rows show the Arabic name instead of a chevron (see ArticleRow), and their number
 * only while searching or filtering. Typing a number finds that Name. The Names also have a theme filter (the
 * button at the end of the search bar opens the badges); it narrows the list before the text search runs.
 */
export function ArticleListScreen({ topic }: { topic: ExploreTopic }) {
  const isDark = useColorScheme() === 'dark'
  const c = exploreTheme[isDark ? 'dark' : 'light']
  const router = useRouter()
  const t = useT()
  const { getArticles } = useExploreContent()
  const articles = useMemo(() => getArticles(topic.id), [topic.id, getArticles])
  const hasThemes = topic.kind === 'names'
  const [filterOpen, setFilterOpen] = useState(false)
  const themes = useNameThemeFilter(articles)
  const { query, setQuery, results: textResults, isSearching } = useSearch(themes.filtered, articleSearchFields)
  const byNumber = findArticlesByNumber(themes.filtered, query)
  const results = byNumber.length > 0 ? byNumber : textResults

  return (
    <View style={{ flex: 1, backgroundColor: Colors[isDark ? 'dark' : 'light'].screenBody }}>
      <ScreenHeader
        title={topic.title ?? topic.label}
        bottomPadding={24}
        left={<BackButton onPress={() => router.back()} color={c.backIcon} />}
      />

      <ExploreBackdrop>
        <View style={{ backgroundColor: c.searchBand, paddingTop: 17, paddingBottom: 21 }}>
          <SearchField
            value={query}
            onChangeText={setQuery}
            placeholder={topic.searchPlaceholder ?? t('common.search')}
            style={{ marginHorizontal: 16 }}
            trailing={
              hasThemes && (
                <NameThemeFilterButton
                  selected={themes.selected}
                  open={filterOpen}
                  onPress={() => setFilterOpen((open) => !open)}
                />
              )
            }
          />
          {hasThemes && filterOpen && (
            <NameThemeFilterPanel selected={themes.selected} onSelect={themes.select} onClear={themes.clear} />
          )}
        </View>

        <FlatList
          data={results}
          keyExtractor={(article) => article.id}
          keyboardShouldPersistTaps='handled'
          showsVerticalScrollIndicator={false}
          style={{ borderTopWidth: 1, borderColor: c.gridLine }}
          renderItem={({ item }) => (
            <ArticleRow
              article={item}
              showNumber={isSearching || themes.isFiltering}
              onPress={() =>
                router.push({
                  pathname: '/explore/[topic]/[article]',
                  params: { topic: topic.id, article: item.id },
                })
              }
            />
          )}
          ListEmptyComponent={
            <Text style={[tw`font-nunito text-[14px] text-center mt-[32px]`, { color: c.rowPreview }]}>
              {t('explore.noResults')}
            </Text>
          }
        />
      </ExploreBackdrop>
    </View>
  )
}
