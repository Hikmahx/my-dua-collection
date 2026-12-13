import type { MaterialCommunityIcons } from '@expo/vector-icons'
import type { ComponentProps } from 'react'

type MaterialIconName = ComponentProps<typeof MaterialCommunityIcons>['name']

/**
 * Stand-ins from @expo/vector-icons (Material Community Icons) for the custom icons that are not drawn yet.
 * They fill the icon picker up to its full size and mirror the icons in the design.
 *
 * To replace one: add the custom SVG under the SAME key (see "Icons" in README_COMPREHENSIVE.md) and delete the
 * key here. Collections that already use the key keep working, now with the custom artwork.
 */
export const PLACEHOLDER_ICONS = {
  sunrise: 'weather-sunset-up',
  sunset: 'weather-sunset-down',
  sparkle: 'star-four-points-outline',
  star: 'star-outline',
  heart: 'heart-outline',
  leaf: 'leaf',
  tree: 'tree-outline',
  wheat: 'barley',
  feather: 'feather',
  mountains: 'terrain',
  people: 'account-group-outline',
  family: 'human-male-child',
  home: 'home-outline',
  medkit: 'medical-bag',
  briefcase: 'briefcase-outline',
  graduation: 'school-outline',
  plane: 'airplane',
  compass: 'compass-outline',
  shield: 'shield-outline',
  drop: 'water-outline',
  beads: 'necklace',
  mosque: 'mosque-outline',
  pray: 'hands-pray',
  gift: 'gift-outline',
  food: 'food-apple-outline',
  water: 'cup-water',
  bed: 'bed-outline',
  clock: 'clock-outline',
  calendar: 'calendar-outline',
  bell: 'bell-outline',
  idea: 'lightbulb-outline',
  flower: 'flower-outline',
  cloud: 'weather-cloudy',
  rain: 'weather-rainy',
  wallet: 'wallet-outline',
} as const satisfies Record<string, MaterialIconName>

export type PlaceholderIconKey = keyof typeof PLACEHOLDER_ICONS

export const PLACEHOLDER_ICON_KEYS = Object.keys(PLACEHOLDER_ICONS) as PlaceholderIconKey[]

export const isPlaceholderIconKey = (name: string): name is PlaceholderIconKey =>
  Object.prototype.hasOwnProperty.call(PLACEHOLDER_ICONS, name)

/** The size a placeholder looks right at: pass as `size` like the custom icons' native sizes. */
export const PLACEHOLDER_ICON_NATIVE_SIZE = 24
