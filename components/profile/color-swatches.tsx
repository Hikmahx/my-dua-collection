import { useSettingsColors } from '@/hooks/use-settings-colors'
import tw from '@/lib/tailwind'
import { Pressable, Text, View } from 'react-native'

/** The most a swatch grows to (ring included), and the space between swatches. */
const MAX_SWATCH = 34
const GAP = 6
/** The color circle's share of the ring's inside, so a gap is left around it. */
const CIRCLE_SHARE = '86%'

interface ColorSwatchesProps {
  label: string
  colors: readonly string[]
  value: string
  onChange: (color: string) => void
}

/**
 * A label and a row of round color choices; the chosen one has a ring. The swatches always stay on one line:
 * they share the width and shrink on narrow screens (up to MAX_SWATCH wide, so on wide screens nothing changes).
 */
export function ColorSwatches({ label, colors, value, onChange }: ColorSwatchesProps) {
  const c = useSettingsColors()
  // a color that is not in the palette (e.g. one from the backend) still shows, as the chosen one
  const options = colors.some((color) => color.toUpperCase() === value.toUpperCase()) ? colors : [...colors, value]

  return (
    <View style={tw`mt-4`}>
      <Text style={[tw`font-nunito-semibold text-[13px] mb-2`, { color: c.title }]}>{label}</Text>
      <View style={tw`flex-row`}>
        {options.map((color, index) => {
          const selected = color.toUpperCase() === value.toUpperCase()
          return (
            <Pressable
              key={color}
              onPress={() => onChange(color)}
              hitSlop={4}
              accessibilityRole='radio'
              accessibilityLabel={`${label} ${color}`}
              accessibilityState={{ selected }}
              style={{
                flex: 1,
                maxWidth: MAX_SWATCH,
                aspectRatio: 1,
                borderRadius: 99,
                borderWidth: 2,
                borderColor: selected ? c.accent : 'transparent',
                alignItems: 'center',
                justifyContent: 'center',
                marginRight: index === options.length - 1 ? 0 : GAP,
              }}
            >
              <View
                style={{
                  width: CIRCLE_SHARE,
                  aspectRatio: 1,
                  borderRadius: 99,
                  backgroundColor: color,
                  borderWidth: 1,
                  borderColor: c.fieldBorder, // so white and cream stay visible
                }}
              />
            </Pressable>
          )
        })}
      </View>
    </View>
  )
}
