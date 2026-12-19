import { getBreakpoint, getSideMargin, getTextScale } from '@/lib/responsive'
import { useWindowDimensions } from 'react-native'

/**
 * The size of the screen the app is on: its class (`xs`, `sm`, `md`, `lg`, see lib/responsive.ts), and the
 * numbers that follow from it. Use it where a layout has to change; plain text sizes already follow the class
 * (see lib/font-scale.ts).
 */
export function useResponsive() {
  const { width } = useWindowDimensions()
  const breakpoint = getBreakpoint(width)
  return {
    width,
    breakpoint,
    isXs: breakpoint === 'xs',
    /** `xs` and `sm`: phones under 420 wide. Use it for "a bit smaller on small phones" tweaks. */
    isCompact: breakpoint === 'xs' || breakpoint === 'sm',
    textScale: getTextScale(width), sideMargin: getSideMargin(width),
  }
}
