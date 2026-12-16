import { exploreTheme } from '@/constants/explore-theme'
import { NAME_THEME_IDS, type NameThemeId } from '@/constants/name-themes'
import { useColorScheme } from '@/hooks/use-color-scheme'
import { useT } from '@/hooks/use-t'
import tw from '@/lib/tailwind'
import { Feather } from '@expo/vector-icons'
import { Pressable, Text, View } from 'react-native'

const useExploreColors = () => exploreTheme[useColorScheme() === 'dark' ? 'dark' : 'light']

interface NameThemeFilterButtonProps {
  /** The chosen theme, if any. The button lights up and shows a dot while one is chosen. */
  selected: NameThemeId | null
  open: boolean
  onPress: () => void
}

/** The button at the end of the search bar that opens and closes the theme panel. */
export function NameThemeFilterButton({ selected, open, onPress }: NameThemeFilterButtonProps) {
  const c = useExploreColors()
  const t = useT()
  const filtering = selected !== null

  return (
    <Pressable
      onPress={onPress}
      hitSlop={8}
      accessibilityRole='button'
      accessibilityLabel={filtering ? `${t('explore.filter')}, ${t(`names.theme.${selected}`)}` : t('explore.filter')}
      accessibilityState={{ expanded: open }}
      style={tw`ml-[12px]`}
    >
      <Feather name='sliders' size={18} color={open || filtering ? c.gold : c.icon} />
      {filtering && (
        <View style={[tw`absolute -top-[3px] -right-[4px] w-[8px] h-[8px] rounded-full`, { backgroundColor: c.badgeActiveBg }]} />
      )}
    </Pressable>
  )
}

interface NameThemeFilterPanelProps {
  selected: NameThemeId | null
  onSelect: (theme: NameThemeId) => void
  onClear: () => void
}

/** Every theme as a badge, wrapped over a few lines. One can be chosen at a time: tap another to switch, tap the chosen one or "Clear" to unchoose. */
export function NameThemeFilterPanel({ selected, onSelect, onClear }: NameThemeFilterPanelProps) {
  const c = useExploreColors()
  const t = useT()

  return (
    <View style={tw`flex-row flex-wrap items-center mx-[16px] mt-[14px]`}>
      {NAME_THEME_IDS.map((theme) => {
        const active = selected === theme
        return (
          <Pressable
            key={theme}
            onPress={() => onSelect(theme)}
            accessibilityRole='button'
            accessibilityState={{ selected: active }}
            style={[
              tw`h-[32px] rounded-full px-[14px] mr-[8px] mb-[8px] justify-center border`,
              { backgroundColor: active ? c.badgeActiveBg : c.badgeBg, borderColor: active ? c.badgeActiveBg : c.gridLine },
            ]}
          >
            <Text style={[tw`font-nunito-semibold text-[13px]`, { color: active ? c.badgeActiveText : c.rowTitle }]}>
              {t(`names.theme.${theme}`)}
            </Text>
          </Pressable>
        )
      })}
      {selected !== null && (
        <Pressable onPress={onClear} hitSlop={8} accessibilityRole='button' style={tw`px-[8px] mb-[8px]`}>
          <Text style={[tw`font-nunito-semibold text-[13px]`, { color: c.gold }]}>{t('search.clear')}</Text>
        </Pressable>
      )}
    </View>
  )
}
