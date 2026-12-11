/**
 * Screen size classes, by width in dp (points on iOS). The app's sizes are designed for a normal phone (`sm` / `md`);
 * the other classes adjust them. Change the numbers here, nothing else needs to know them.
 *
 *   xs  under 370   small phones, e.g. 360 wide Androids, iPhone SE
 *   sm  370-419     most phones (iPhone 14: 390, iPhone 15 Pro: 393)
 *   md  420-599     big phones (Pro Max: 430)
 *   lg  600 and up  tablets
 */
export type Breakpoint = 'xs' | 'sm' | 'md' | 'lg'

const BREAKPOINTS = { sm: 370, md: 420, lg: 600 } as const

/** Every font size (and line height) is multiplied by this: smaller on small phones, larger on tablets. */
const TEXT_SCALE: Record<Breakpoint, number> = { xs: 0.9, sm: 1, md: 1, lg: 1.12 }

/** The space between the screen's edge and its content (Home, the screen headers). */
const SIDE_MARGIN: Record<Breakpoint, number> = { xs: 20, sm: 30, md: 30, lg: 30 }

export function getBreakpoint(width: number): Breakpoint {
  if (width < BREAKPOINTS.sm) return 'xs'
  if (width < BREAKPOINTS.md) return 'sm'
  if (width < BREAKPOINTS.lg) return 'md'
  return 'lg'
}

export const getTextScale = (width: number) => TEXT_SCALE[getBreakpoint(width)]
export const getSideMargin = (width: number) => SIDE_MARGIN[getBreakpoint(width)]
