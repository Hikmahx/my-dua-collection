import { ANDROID_MAX_FONT_SCALE } from '@/constants/ui'
import { getTextScale } from '@/lib/responsive'
import { Dimensions, Platform, StyleSheet, Text, TextInput } from 'react-native'

type Renderable = { render?: (props: Record<string, unknown>, ref: unknown) => unknown }

/**
 * Wraps a component's render function so that every Text / TextInput
 *  - is multiplied by the screen's text scale (smaller on small phones, see lib/responsive.ts): the font size and
 *    the line height, wherever they were set (`text-[14px]` classes and style objects alike), and
 *  - on Android, does not grow past ANDROID_MAX_FONT_SCALE with the phone's font size setting.
 * A component that sets its own `maxFontSizeMultiplier` keeps it.
 */
function wrap(component: Renderable) {
  const original = component.render
  if (typeof original !== 'function') return
  component.render = function render(this: unknown, props, ref) {
    const scale = getTextScale(Dimensions.get('window').width)
    let style = props.style
    if (scale !== 1) {
      const flat = StyleSheet.flatten(style as never) as { fontSize?: number; lineHeight?: number } | undefined
      if (flat?.fontSize !== undefined) {
        style = [
          style,
          { fontSize: flat.fontSize * scale, ...(flat.lineHeight !== undefined ? { lineHeight: flat.lineHeight * scale } : null) },
        ]
      }
    }
    const maxFontSizeMultiplier = props.maxFontSizeMultiplier ?? (Platform.OS === 'android' ? ANDROID_MAX_FONT_SCALE : undefined)
    return original.call(this, { ...props, style, maxFontSizeMultiplier }, ref)
  }
}

let applied = false

/**
 * Call once, before the first screen is drawn (the root layout does). `defaultProps` no longer works with React 19,
 * so the two components' render functions are wrapped instead.
 */
export function setUpTextScaling() {
  if (applied) return
  applied = true
  wrap(Text as unknown as Renderable)
  wrap(TextInput as unknown as Renderable)
}
