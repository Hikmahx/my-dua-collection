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
  return { width, breakpoint, isXs: breakpoint === 'xs', textScale: getTextScale(width), sideMargin: getSideMargin(width) }
}
