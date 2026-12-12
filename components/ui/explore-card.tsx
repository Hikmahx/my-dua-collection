import { CollectionIcon, collectionIconNativeSize, type CollectionIconKey } from '@/components/icons/collection-icons'
import { exploreTheme } from '@/constants/explore-theme'
import { useColorScheme } from '@/hooks/use-color-scheme'
import tw from '@/lib/tailwind'
import { Pressable, StyleSheet, Text, View } from 'react-native'

/** Tall enough for Berkshire Swash's descenders and flourishes on Android, which cut a tighter line. */
const LABEL_LINE_HEIGHT = 22

export interface ExploreCardProps {
  label?: string
  iconKey?: CollectionIconKey
  /** Position in the grid (0-based). Even / odd cells get the two alternating shades. */
  index: number
  columns: number
  isLastRow: boolean
  /** The small label of a special occasion's block ("This season"). A card with one is highlighted: gold border. */
  badge?: string
  onPress?: () => void
}

/**
 * One cell of the Explore grid. It fills its row (flex: 1), so the grid stretches to the
 * available height. With no label/icon it renders an empty (but styled) cell. A `badge` marks the special
 * occasion's block: a gold border, a greener icon box and the badge under the label.
 */
export function ExploreCard({
  label,
  iconKey,
  index,
  columns,
  isLastRow,
  badge,
  onPress,
}: ExploreCardProps) {
  const isDark = useColorScheme() === 'dark'
  const c = exploreTheme[isDark ? 'dark' : 'light']
  const isLastCol = index % columns === columns - 1

  return (
    <Pressable
      disabled={!label}
      accessibilityRole='button'
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => ({
        flex: 1,
        backgroundColor: index % 2 === 0 ? c.cellA : c.cellB,
        borderRightWidth: isLastCol ? 0 : 1,
        borderBottomWidth: isLastRow ? 0 : 1,
        borderColor: c.gridLine,
        opacity: pressed ? 0.7 : 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 8,
      })}
    >
      {badge ? (
        <View
          pointerEvents='none'
          style={[StyleSheet.absoluteFill, { borderWidth: 1, borderColor: c.specialBorder }]}
        />
      ) : null}
      {label && iconKey ? (
        <>
          <View
            style={[
              tw`w-[56px] h-[56px] rounded-[16px] items-center justify-center mb-[10px]`,
              { backgroundColor: badge ? c.specialIconBox : c.iconBox },
            ]}
          >
            {/* size = the icon's designed size, so every icon looks like it does in Figma */}
            <CollectionIcon name={iconKey} color={c.icon} size={collectionIconNativeSize(iconKey)} />
          </View>
          {/* a slot of at least 2 lines so one-line and two-line labels keep the icons aligned; it grows rather than cutting a long label */}
          <View style={{ minHeight: 2 * LABEL_LINE_HEIGHT + 4, justifyContent: 'flex-start' }}>
            <Text
              numberOfLines={2}
              style={[
                tw`font-berkshire text-[15px] text-center`,
                { color: c.label, lineHeight: LABEL_LINE_HEIGHT },
              ]}
            >
              {label}
            </Text>
            {badge ? (
              <Text
                numberOfLines={1}
                style={[
                  tw`font-nunito text-[9px] text-center mt-[5px]`,
                  { color: c.specialBadge, letterSpacing: 1, textTransform: 'uppercase' },
                ]}
              >
                {badge}
              </Text>
            ) : null}
          </View>
        </>
      ) : null}
    </Pressable>
  )
}
