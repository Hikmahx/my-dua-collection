import { Platform } from 'react-native'

/**
 * A Modal can't open (and an Alert can't show) while another modal is still closing: iOS ignores
 * it. Anything that follows a modal waits this long for that modal to finish closing.
 */
export const AFTER_MODAL_CLOSE_MS = 350

/**
 * Android only. The biggest the system's font size may make the app's text (1 = the size we designed). A phone set
 * to a large font size otherwise cuts the titles, overflows the rows and pushes buttons off the screen.
 * iOS is not capped. Raise it (e.g. 1.15) to let Android users with a large font size have a little more.
 */
export const ANDROID_MAX_FONT_SCALE = 1

/** Android: space kept under the status bar, on top of its height. */
export const ANDROID_TOP_EXTRA = 8

/**
 * The bottom tab bar: its height without the system's bottom space, the space above the icons, and how much of the bottom inset it does not use. Android's labels
 * need more room (its text is taller), or they spill under the navigation buttons.
 */
export const TAB_BAR = Platform.select({
  android: { height: 58, paddingTop: 6, bottomTrim: 0 },
  default: { height: 52, paddingTop: 8, bottomTrim: 4 },
})

/**
 * The tab icons are meant to look the same size (a glyph about 20 wide). Each is drawn in a box of the size below: the
 * Explore magnifier and the heart fill nearly all of their box, so theirs is smaller; the Tasbih and Settings icons
 * have a viewBox cut to their glyph (components/icons), so they use the standard 24. Home is a Material icon (20 of 24).
 */
export const TAB_ICON_SIZE = { standard: 24, explore: 21, favorite: 22 } as const

/** The tab labels' font size: smaller on a small phone, so "Favorites" is not cut. */
export const TAB_LABEL_SIZE = { xs: 11, other: 12 } as const
