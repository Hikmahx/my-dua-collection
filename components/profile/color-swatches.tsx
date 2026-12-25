import { useSettingsColors } from '@/hooks/use-settings-colors'
import tw from '@/lib/tailwind'
import { Pressable, View } from 'react-native'

const PER_ROW = 5
/** The color circle's share of the ring's inside, so a gap is left around it. */
const CIRCLE_SHARE = '86%'

interface ColorSwatchesProps {
  /** Read by screen readers. */
  label: string
  colors: readonly string[]
  value: string
  onChange: (color: string) => void
}

/**
 * A grid of round color choices; the chosen one has a ring. Five to a row, each a fifth of the width,
 * so ten colors make two rows on any screen.
 */
export function ColorSwatches({ label, colors, value, onChange }: ColorSwatchesProps) {
  const c = useSettingsColors()
  // a color that is not in the palette (e.g. one from the backend) still shows, as the chosen one
  const options = colors.some((color) => color.toUpperCase() === value.toUpperCase()) ? colors : [...colors, value]

  return (
    <View style={tw`mt-4`}>
      <View style={tw`flex-row flex-wrap`} accessibilityRole='radiogroup' accessibilityLabel={label}>
        {options.map((color) => {
          const selected = color.toUpperCase() === value.toUpperCase()
          return (
            <Pressable
              key={color}
              onPress={() => onChange(color)}
              accessibilityRole='radio'
              accessibilityLabel={`${label} ${color}`}
              accessibilityState={{ selected }}
              style={{ width: `${100 / PER_ROW}%`, alignItems: 'center', paddingVertical: 4 }}
            >
              <View
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: 24,
                  borderWidth: 2,
                  borderColor: selected ? c.accent : 'transparent',
                  alignItems: 'center',
                  justifyContent: 'center',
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
              </View>
            </Pressable>
          )
        })}
      </View>
    </View>
  )
}
