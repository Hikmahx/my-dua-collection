import type { Feather, Ionicons, MaterialCommunityIcons } from '@expo/vector-icons'
import type { ComponentProps } from 'react'

/** One glyph of @expo/vector-icons: the set it comes from and its name in that set. */
type Glyph =
  | { set: 'ionicons'; name: ComponentProps<typeof Ionicons>['name'] }
  | { set: 'material'; name: ComponentProps<typeof MaterialCommunityIcons>['name'] }
  | { set: 'feather'; name: ComponentProps<typeof Feather>['name'] }

const ion = (name: Extract<Glyph, { set: 'ionicons' }>['name']): Glyph => ({ set: 'ionicons', name })

/**
 * Outline stand-ins (from @expo/vector-icons) for the custom icons that are not drawn yet. They fill the icon picker
 * up to its full size. Ionicons' outline versions are used wherever they exist; the rest come from the other sets.
 *
 * To replace one: add the custom SVG under the SAME key (see "Icon Library" in README_COMPREHENSIVE.md) and delete
 * the key here. Collections that already use the key keep working, now with the custom artwork.
 */
export const PLACEHOLDER_ICONS = {
  sparkle: ion('sparkles-outline'),
  star: ion('star-outline'),
  heart: ion('heart-outline'),
  leaf: ion('leaf-outline'),
  tree: { set: 'material', name: 'tree-outline' },
  // wheat: { set: 'material', name: 'barley' },
  // feather: { set: 'feather', name: 'feather' },
  mountains: { set: 'material', name: 'image-filter-hdr-outline' },
  people: ion('people-outline'),
  home: ion('home-outline'),
  medkit: ion('medkit-outline'),
  briefcase: ion('briefcase-outline'),
  graduation: ion('school-outline'),
  plane: ion('airplane-outline'),
  compass: ion('compass-outline'),
  shield: ion('shield-outline'),
  drop: ion('water-outline'),
  gift: ion('gift-outline'),
  food: ion('nutrition-outline'),
  water: ion('beaker-outline'),
  clock: ion('time-outline'),
  bell: ion('notifications-outline'),
  idea: ion('bulb-outline'),
  flower: ion('flower-outline'),
  cloud: ion('cloud-outline'),
} as const satisfies Record<string, Glyph>

export type PlaceholderIconKey = keyof typeof PLACEHOLDER_ICONS

export const PLACEHOLDER_ICON_KEYS = Object.keys(PLACEHOLDER_ICONS) as PlaceholderIconKey[]

export const isPlaceholderIconKey = (name: string): name is PlaceholderIconKey =>
  Object.prototype.hasOwnProperty.call(PLACEHOLDER_ICONS, name)

/** The size the glyphs are drawn at when no size is given. */
export const PLACEHOLDER_ICON_NATIVE_SIZE = 24
