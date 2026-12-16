import { exploreTheme } from '@/constants/explore-theme'
import { NAME_THEME_IDS, type NameThemeId } from '@/constants/name-themes'
import { useColorScheme } from '@/hooks/use-color-scheme'
import { useResponsive } from '@/hooks/use-responsive'
import { useT } from '@/hooks/use-t'
import tw from '@/lib/tailwind'
import { useEffect, useRef } from 'react'
import { Pressable, ScrollView, Text } from 'react-native'

const useExploreColors = () => exploreTheme[useColorScheme() === 'dark' ? 'dark' : 'light']

/** The space between the screen's edge and the first / last chip; the same as the search box above. */
const SIDE_PADDING = 16

/** The key of the "All" chip in the layout offsets, next to the theme ids. */
const ALL_KEY = 'all'

/** The chip sizes, in one place. Compact is for `xs` and `sm` phones (under 420 wide, see lib/responsive.ts). */
const CHIP_SIZE = {
  regular: { height: 28, paddingX: 12, gap: 6, fontSize: 12 },
  compact: { height: 24, paddingX: 9, gap: 5, fontSize: 11 },
} as const

interface ThemeChipProps {
  label: string
  active: boolean
  onPress: () => void
  onLayoutX: (x: number) => void
}

/** One chip of the row. Both the "All" chip and the theme chips are drawn by this. */
function ThemeChip({ label, active, onPress, onLayoutX }: ThemeChipProps) {
  const c = useExploreColors()
  const { breakpoint } = useResponsive()
  const size = CHIP_SIZE[breakpoint === 'xs' || breakpoint === 'sm' ? 'compact' : 'regular']

  return (
    <Pressable
      onPress={onPress}
      onLayout={(event) => onLayoutX(event.nativeEvent.layout.x)}
      hitSlop={{ top: 4, bottom: 4 }}
      accessibilityRole='button'
      accessibilityState={{ selected: active }}
      style={[
        tw`justify-center border`,
        {
          height: size.height,
          borderRadius: size.height / 2,
          paddingHorizontal: size.paddingX,
          marginRight: size.gap,
          backgroundColor: active ? c.badgeActiveBg : c.badgeBg,
          borderColor: active ? c.badgeActiveBg : c.gridLine,
        },
      ]}
    >
      <Text style={[tw`font-nunito-semibold`, { fontSize: size.fontSize, color: active ? c.badgeActiveText : c.rowTitle }]}>{label}</Text>
    </Pressable>
  )
}

interface NameThemeFilterRowProps {
  /** The chosen theme, or `null` for All. */
  selected: NameThemeId | null
  /** Tapping the chosen theme again unchooses it, like tapping "All". */
  onSelect: (theme: NameThemeId) => void
  onClear: () => void
}

/**
 * The theme filter of the Names list: a row of chips under the search box that scrolls sideways, "All" first and
 * then every theme. One can be chosen at a time, and the row scrolls to keep the chosen chip in view.
 */
export function NameThemeFilterRow({ selected, onSelect, onClear }: NameThemeFilterRowProps) {
  const t = useT()
  const scrollRef = useRef<ScrollView>(null)
  const offsets = useRef<Record<string, number>>({})

  useEffect(() => {
    const x = offsets.current[selected ?? ALL_KEY] ?? 0
    scrollRef.current?.scrollTo({ x: Math.max(0, x - SIDE_PADDING), animated: true })
  }, [selected])

  const setOffset = (key: string) => (x: number) => {
    offsets.current[key] = x
  }

  return (
    <ScrollView
      ref={scrollRef}
      horizontal
      showsHorizontalScrollIndicator={false}
      keyboardShouldPersistTaps='handled'
      style={{ flexGrow: 0, marginTop: 12 }}
      contentContainerStyle={{ paddingHorizontal: SIDE_PADDING, alignItems: 'center' }}
    >
      <ThemeChip label={t('explore.allThemes')} active={selected === null} onPress={onClear} onLayoutX={setOffset(ALL_KEY)} />
      {NAME_THEME_IDS.map((theme) => (
        <ThemeChip
          key={theme}
          label={t(`names.theme.${theme}`)}
          active={selected === theme}
          onPress={() => onSelect(theme)}
          onLayoutX={setOffset(theme)}
        />
      ))}
    </ScrollView>
  )
}
