import { exploreTheme } from '@/constants/explore-theme'
import { NAME_THEME_IDS, type NameThemeId } from '@/constants/name-themes'
import { useColorScheme } from '@/hooks/use-color-scheme'
import { useT } from '@/hooks/use-t'
import tw from '@/lib/tailwind'
import { Feather } from '@expo/vector-icons'
import { Pressable, Text, View } from 'react-native'

const useExploreColors = () => exploreTheme[useColorScheme() === 'dark' ? 'dark' : 'light']

interface NameThemeFilterButtonProps {
  /** How many themes are ticked. Shown on the button. */
  count: number
  open: boolean
  onPress: () => void
}

/** The button at the end of the search bar that opens and closes the theme panel. */
export function NameThemeFilterButton({ count, open, onPress }: NameThemeFilterButtonProps) {
  const c = useExploreColors()
  const t = useT()

  return (
    <Pressable
      onPress={onPress}
      hitSlop={8}
      accessibilityRole='button'
      accessibilityLabel={count > 0 ? `${t('explore.filter')}, ${count}` : t('explore.filter')}
      accessibilityState={{ expanded: open }}
      style={tw`ml-[12px]`}
    >
      <Feather name='sliders' size={18} color={open || count > 0 ? c.gold : c.icon} />
      {count > 0 && (
        <View
          style={[
            tw`absolute -top-[6px] -right-[8px] min-w-[14px] h-[14px] rounded-full items-center justify-center px-[3px]`,
            { backgroundColor: c.badgeActiveBg },
          ]}
        >
          <Text style={[tw`font-nunito-semibold text-[9px]`, { color: c.badgeActiveText }]}>{count}</Text>
        </View>
      )}
    </Pressable>
  )
}

interface NameThemeFilterPanelProps {
  selected: NameThemeId[]
  onToggle: (theme: NameThemeId) => void
  onClear: () => void
}

/** Every theme as a badge, wrapped over a few lines. Tap to tick or untick; "Clear" unticks all. */
export function NameThemeFilterPanel({ selected, onToggle, onClear }: NameThemeFilterPanelProps) {
  const c = useExploreColors()
  const t = useT()

  return (
    <View style={tw`flex-row flex-wrap items-center mx-[16px] mt-[14px]`}>
      {NAME_THEME_IDS.map((theme) => {
        const active = selected.includes(theme)
        return (
          <Pressable
            key={theme}
            onPress={() => onToggle(theme)}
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
      {selected.length > 0 && (
        <Pressable onPress={onClear} hitSlop={8} accessibilityRole='button' style={tw`px-[8px] mb-[8px]`}>
          <Text style={[tw`font-nunito-semibold text-[13px]`, { color: c.gold }]}>{t('search.clear')}</Text>
        </Pressable>
      )}
    </View>
  )
}
