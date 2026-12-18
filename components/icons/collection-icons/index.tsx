import { Feather, FontAwesome5, Ionicons, MaterialCommunityIcons } from '@expo/vector-icons'
import React from 'react'
import Svg, { Path } from 'react-native-svg'
import {
  LINE_ICON_KEYS,
  LineIcon,
  isLineIconKey,
  lineIconNativeSize,
  type LineIconKey,
} from './line-icons'
import {
  isPlaceholderIconKey,
  PLACEHOLDER_ICON_NATIVE_SIZE,
  PLACEHOLDER_ICON_KEYS,
  PLACEHOLDER_ICONS,
  type PlaceholderIconKey,
} from './placeholder-icons'

export { LINE_ICON_KEYS, lineIconNativeSize, type LineIconKey, type PlaceholderIconKey }

const GOLD = '#C2A462'

export const DUA_ICON_KEYS = ['book', 'sun', 'moon', 'lamp', 'journal', 'hands'] as const
export type DuaIconKey = (typeof DUA_ICON_KEYS)[number]

/** Every icon a collection (or Explore topic) can use. */
export type CollectionIconKey = DuaIconKey | LineIconKey | PlaceholderIconKey

/** Icons made for one special occasion (data/special.json). They are drawn like any other, but not offered in the picker. */
const OCCASION_ONLY_ICON_KEYS: readonly CollectionIconKey[] = ['arabic-six']

/**
 * All selectable icons, in picker order: the custom ones first, then the placeholders (see placeholder-icons.ts).
 * It builds the "choose an icon" grid, which is 5 x 10 = 50 icons, so the occasion-only icons are left out.
 */
export const COLLECTION_ICON_KEYS: readonly CollectionIconKey[] = [
  ...DUA_ICON_KEYS,
  ...LINE_ICON_KEYS,
  ...PLACEHOLDER_ICON_KEYS,
].filter((key) => !OCCASION_ONLY_ICON_KEYS.includes(key))

/** Width each hand-drawn (non-line) icon was designed at: pass as `size` to render it exactly as designed. */
const DUA_ICON_NATIVE_SIZE: Record<DuaIconKey, number> = { book: 29, sun: 28, moon: 28, lamp: 28, journal: 28, hands: 25 }

/** The size to render any collection icon at so it looks exactly like the design (see CollectionIcon). */
export const collectionIconNativeSize = (name: CollectionIconKey) => {
  if (isLineIconKey(name)) return lineIconNativeSize(name)
  if (isPlaceholderIconKey(name)) return PLACEHOLDER_ICON_NATIVE_SIZE
  return DUA_ICON_NATIVE_SIZE[name]
}

interface CollectionIconProps {
  name: CollectionIconKey
  color?: string
  size?: number
  /**
   * Outline weight for ALL icons at once. 1 = the default (every icon looks equally thick).
   * Try 1.2 for a bit bolder, 0.8 for lighter.
   */
  thickness?: number
}


const TARGET_WEIGHT = 1.5 // desired outline thickness for every icon (px @ size 29)

const NATIVE_WEIGHT = {
  book: 0.5,
  sun: 0.52,
  moon: 0.52,
  lamp: 1.24,
  journal: 1.04,
  hands: 1.33,
} as const

// Extra canvas around the artwork so thicker outlines never get clipped at the edges
const PAD = 1

/** Svg frame: artwork keeps exactly `size`, plus PAD of breathing room on every side. */
const frame = (w: number, h: number, size: number) => ({
  width: (size * (w + 2 * PAD)) / w,
  height: (size * (h + 2 * PAD)) / w,
  viewBox: `${-PAD} ${-PAD} ${w + 2 * PAD} ${h + 2 * PAD}`,
})

/** Stroke width (in viewBox units) for the icons drawn with strokes. */
const strokeUnits = (vbWidth: number, thickness: number) =>
  (TARGET_WEIGHT * thickness * vbWidth) / 29

/**
 * Sun, moon and lamp are filled hairline shapes (no stroke to widen), so we add a
 * same-colour stroke around them – just enough to reach the target weight.
 */
const fillBoost = (
  color: string,
  vbWidth: number,
  native: number,
  thickness: number
) => {
  const extra = Math.max(0, TARGET_WEIGHT * thickness - native)
  return extra > 0
    ? {
        stroke: color,
        strokeWidth: (extra * vbWidth) / 29,
        strokeLinejoin: 'round' as const,
      }
    : {}
}

/** Renders any collection icon by name (see COLLECTION_ICON_KEYS). */
export function CollectionIcon({
  name,
  color = GOLD,
  size = 28,
  thickness = 1,
}: CollectionIconProps) {
  if (isLineIconKey(name)) {
    return <LineIcon name={name} color={color} size={size} thickness={thickness} />
  }
  if (isPlaceholderIconKey(name)) {
    const glyph = PLACEHOLDER_ICONS[name]
    if (glyph.set === 'ionicons') return <Ionicons name={glyph.name} size={size} color={color} />
    if (glyph.set === 'feather') return <Feather name={glyph.name} size={size} color={color} />
    return <MaterialCommunityIcons name={glyph.name} size={size} color={color} />
  }
  const props = { color, size, thickness }
  switch (name) {
    case 'book':
      return <BookIcon {...props} />
    case 'sun':
      return <SunIcon {...props} />
    case 'moon':
      return <MoonIcon {...props} />
    case 'lamp':
      return <LampIcon {...props} />
    case 'journal':
      return <JournalIcon {...props} />
    case 'hands':
      return <HandsIcon {...props} />
    default:
      return <BookIcon {...props} />
  }
}

/** Kept so earlier imports keep working – same as CollectionIcon. */
export const CollectionLineIcon = CollectionIcon

/** Alternative set from @expo/vector-icons (not used by default). */
export function CollectionVectorIcon({
  name,
  color = GOLD,
  size = 28,
}: Omit<CollectionIconProps, 'thickness'>) {
  switch (name) {
    case 'book':
      return <FontAwesome5 name='quran' size={size * 0.85} color={color} />
    case 'sun':
      return <MaterialCommunityIcons name='weather-sunset-up' size={size} color={color} />
    case 'moon':
      return <MaterialCommunityIcons name='moon-waning-crescent' size={size} color={color} />
    case 'lamp':
      return <MaterialCommunityIcons name='mosque-outline' size={size} color={color} />
    case 'journal':
      return <MaterialCommunityIcons name='book-open-page-variant-outline' size={size} color={color} />
    case 'hands':
      return <MaterialCommunityIcons name='hands-pray' size={size} color={color} />
    default:
      return <FontAwesome5 name='quran' size={size * 0.85} color={color} />
  }
}

function BookIcon({ color, size, thickness }: { color: string; size: number; thickness: number }) {
  const sw = strokeUnits(29, thickness)
  return (
    <Svg {...frame(29, 25, size)} fill='none'>
      <Path
        d='M25.2073 6.25564L24.286 5.04146C23.776 4.36925 23.521 4.03315 23.1869 4.00207C22.8528 3.97099 22.4798 4.28996 21.7338 4.92788C19.3228 6.98964 16.9118 6.68505 14.5008 10.3923C12.0898 6.68505 9.67877 6.98964 7.26777 4.92788C6.52178 4.28996 6.14879 3.97099 5.81469 4.00207C5.48059 4.03315 5.22557 4.36925 4.71554 5.04146L3.7943 6.25564C3.43836 6.72475 3.2604 6.9593 3.30852 7.20617C3.35665 7.45304 3.61332 7.62218 4.12665 7.96046L12.7821 13.6643C13.6096 14.2096 14.0234 14.4823 14.5008 14.4823C14.9782 14.4823 15.392 14.2096 16.2195 13.6643L24.8749 7.96046C25.3882 7.62218 25.6449 7.45304 25.693 7.20617C25.7412 6.9593 25.5632 6.72475 25.2073 6.25564Z'
        stroke={color}
        strokeWidth={sw}
        strokeLinecap='round'
        strokeLinejoin='round'
      />
      <Path
        d='M28.5 9.82324L6.1 23.7996V18.3306M0.5 9.82324L22.9 23.7996V18.3306'
        stroke={color}
        strokeWidth={sw}
        strokeLinecap='round'
        strokeLinejoin='round'
      />
    </Svg>
  )
}

function SunIcon({ color, size, thickness }: { color: string; size: number; thickness: number }) {
  const boost = fillBoost(color, 28, NATIVE_WEIGHT.sun, thickness)
  return (
    <Svg {...frame(28, 28, size)} fill='none'>
      <Path
        d='M0.243109 13.7773H27.7569C27.8911 13.7773 28 13.6684 28 13.5342C28 13.3999 27.8911 13.2911 27.7569 13.2911H21.4235C21.1029 12.53 20.6694 11.8242 20.1308 11.1925C20.0437 11.0903 19.8902 11.0781 19.788 11.1653C19.6859 11.2524 19.6737 11.4058 19.7608 11.5079C20.2222 12.0491 20.6021 12.6479 20.894 13.2911H19.9873C19.5033 12.1554 18.712 11.1856 17.6898 10.4807C16.6021 9.73051 15.3261 9.33398 14 9.33398C12.6738 9.33398 11.3979 9.73051 10.3101 10.4807C9.28795 11.1856 8.49668 12.1554 8.01269 13.2911H6.80933C7.24006 12.3397 7.86522 11.4681 8.63265 10.755C8.73098 10.6636 8.73664 10.5098 8.64523 10.4114C8.55382 10.3131 8.40001 10.3074 8.30167 10.3989C7.43363 11.2055 6.73686 12.2031 6.27884 13.2911H0.243109C0.108855 13.2911 0 13.3999 0 13.5342C0 13.6684 0.108855 13.7773 0.243109 13.7773ZM10.2652 13.2911C11.1041 12.065 12.5006 11.3179 14 11.3179C15.4994 11.3179 16.8958 12.065 17.7347 13.2911H10.2652ZM14 9.82014C16.3618 9.82014 18.4665 11.1718 19.455 13.2911H18.3109C17.41 11.7711 15.7697 10.8317 13.9999 10.8317C12.2302 10.8317 10.5899 11.7711 9.68888 13.2911H8.5449C9.53341 11.1718 11.6381 9.82014 14 9.82014Z'
        fill={color}
        {...boost}
      />
      <Path
        d='M27.7569 14.8545H0.243109C0.108855 14.8545 0 14.9633 0 15.0976C0 15.2319 0.108855 15.3407 0.243109 15.3407H27.7569C27.8911 15.3407 28 15.2319 28 15.0976C28 14.9633 27.8911 14.8545 27.7569 14.8545Z'
        fill={color}
        {...boost}
      />
      <Path
        d='M25.0391 17.5576H17.0302C16.896 17.5576 16.7871 17.6665 16.7871 17.8007C16.7871 17.935 16.896 18.0438 17.0302 18.0438H25.0391C25.1734 18.0438 25.2822 17.935 25.2822 17.8007C25.2822 17.6665 25.1734 17.5576 25.0391 17.5576Z'
        fill={color}
        {...boost}
      />
      <Path
        d='M12.7015 17.5576H5.55854C5.42429 17.5576 5.31543 17.6665 5.31543 17.8007C5.31543 17.935 5.42429 18.0438 5.55854 18.0438H12.7015C12.8358 18.0438 12.9446 17.935 12.9446 17.8007C12.9446 17.6665 12.8358 17.5576 12.7015 17.5576Z'
        fill={color}
        {...boost}
      />
      <Path
        d='M7.83095 18.9189H1.01264C0.878387 18.9189 0.769531 19.0278 0.769531 19.1621C0.769531 19.2963 0.878387 19.4052 1.01264 19.4052H7.83095C7.96521 19.4052 8.07406 19.2963 8.07406 19.1621C8.07406 19.0278 7.96526 18.9189 7.83095 18.9189Z'
        fill={color}
        {...boost}
      />
      <Path
        d='M17.6799 19.3525H13.5673C13.4331 19.3525 13.3242 19.4614 13.3242 19.5956C13.3242 19.7299 13.4331 19.8388 13.5673 19.8388H17.6799C17.8142 19.8388 17.923 19.7299 17.923 19.5956C17.923 19.4614 17.8142 19.3525 17.6799 19.3525Z'
        fill={color}
        {...boost}
      />
      <Path
        d='M11.1915 9.14558C11.2193 9.14558 11.2477 9.14072 11.2754 9.13054C12.1464 8.80992 13.0631 8.64735 13.9999 8.64735C14.1342 8.64735 14.243 8.53849 14.243 8.40424C14.243 8.26999 14.1342 8.16113 13.9999 8.16113C13.0055 8.16113 12.0323 8.33377 11.1074 8.67429C10.9814 8.72068 10.9169 8.86043 10.9633 8.98644C10.9995 9.08466 11.0924 9.14558 11.1915 9.14558Z'
        fill={color}
        {...boost}
      />
    </Svg>
  )
}

function MoonIcon({ color, size, thickness }: { color: string; size: number; thickness: number }) {
  const boost = fillBoost(color, 28, NATIVE_WEIGHT.moon, thickness)
  return (
    <Svg {...frame(28, 28, size)} fill='none'>
      <Path
        d='M0.243109 16.9339H27.7569C27.8911 16.9339 28 16.8251 28 16.6908C28 16.5566 27.8911 16.4477 27.7569 16.4477H18.5005C19.1773 15.8174 19.7052 15.0645 20.0613 14.2344H23.0605C23.1948 14.2344 23.3037 14.1255 23.3037 13.9913C23.3037 13.857 23.1948 13.7482 23.0605 13.7482H20.2469C20.4733 13.0767 20.5925 12.3637 20.5925 11.6307C20.5925 11.2592 20.5609 10.8848 20.4985 10.5179C20.4789 10.4026 20.3801 10.3176 20.2631 10.3155C20.1482 10.314 20.0444 10.395 20.0207 10.5095C19.6261 12.4228 17.9195 13.8115 15.9627 13.8115C13.6779 13.8115 11.8191 11.9527 11.8191 9.6679C11.8191 9.10109 11.9363 8.55555 12.1484 8.05652H13.6222C13.7565 8.05652 13.8653 7.94767 13.8653 7.81341C13.8653 7.67916 13.7565 7.57031 13.6222 7.57031H12.3939C12.5721 7.26788 12.7877 6.98913 13.0351 6.74088H16.4251C16.5593 6.74088 16.6682 6.63202 16.6682 6.49777C16.6682 6.36351 16.5593 6.25466 16.4251 6.25466H13.6164C14.0605 5.9476 14.5687 5.72382 15.1211 5.60988C15.2356 5.58625 15.3171 5.48443 15.315 5.36751C15.313 5.25059 15.228 5.15169 15.1127 5.13207C14.7458 5.06972 14.3714 5.03809 13.9999 5.03809C11.3773 5.03809 9.10777 6.57756 8.04673 8.80015H5.44232C5.30806 8.80015 5.19921 8.90901 5.19921 9.04326C5.19921 9.17751 5.30806 9.28637 5.44232 9.28637H7.83857C7.56034 10.0151 7.40744 10.8053 7.40744 11.6306C7.40744 12.7076 7.66399 13.7415 8.14174 14.6634H6.69127C6.55701 14.6634 6.44816 14.7722 6.44816 14.9065C6.44816 15.0407 6.55701 15.1496 6.69127 15.1496H8.42094C8.71999 15.622 9.08128 16.0582 9.49949 16.4477H0.243109C0.108855 16.4477 0 16.5565 0 16.6908C0 16.825 0.108855 16.9339 0.243109 16.9339ZM7.89371 11.6307C7.89371 8.29877 10.5763 5.58162 13.895 5.52528C12.3604 6.2951 11.333 7.88904 11.333 9.66796C11.333 12.2208 13.4099 14.2978 15.9627 14.2978C17.7417 14.2978 19.3356 13.2703 20.1054 11.7357C20.0744 13.5921 19.2208 15.3024 17.7518 16.4478H10.2482C8.75151 15.2807 7.89371 13.5274 7.89371 11.6307Z'
        fill={color}
        {...boost}
      />
      <Path
        d='M27.7569 17.9785H0.243109C0.108855 17.9785 0 18.0874 0 18.2216C0 18.3559 0.108855 18.4647 0.243109 18.4647H27.7569C27.8911 18.4647 28 18.3559 28 18.2216C28 18.0874 27.8911 17.9785 27.7569 17.9785Z'
        fill={color}
        {...boost}
      />
      <Path
        d='M24.9786 20.6816H16.9697C16.8354 20.6816 16.7266 20.7905 16.7266 20.9247C16.7266 21.059 16.8354 21.1679 16.9697 21.1679H24.9786C25.1128 21.1679 25.2217 21.059 25.2217 20.9247C25.2217 20.7905 25.1128 20.6816 24.9786 20.6816Z'
        fill={color}
        {...boost}
      />
      <Path
        d='M12.641 20.6816H5.49799C5.36374 20.6816 5.25488 20.7905 5.25488 20.9247C5.25488 21.059 5.36374 21.1679 5.49799 21.1679H12.641C12.7752 21.1679 12.8841 21.059 12.8841 20.9247C12.8841 20.7905 12.7752 20.6816 12.641 20.6816Z'
        fill={color}
        {...boost}
      />
      <Path
        d='M7.77041 22.043H0.952093C0.81784 22.043 0.708984 22.1518 0.708984 22.2861C0.708984 22.4203 0.81784 22.5292 0.952093 22.5292H7.77041C7.90466 22.5292 8.01351 22.4203 8.01351 22.2861C8.01351 22.1518 7.90466 22.043 7.77041 22.043Z'
        fill={color}
        {...boost}
      />
      <Path
        d='M17.6194 22.4766H13.5068C13.3725 22.4766 13.2637 22.5854 13.2637 22.7197C13.2637 22.8539 13.3725 22.9628 13.5068 22.9628H17.6194C17.7536 22.9628 17.8625 22.8539 17.8625 22.7197C17.8625 22.5854 17.7536 22.4766 17.6194 22.4766Z'
        fill={color}
        {...boost}
      />
      <Path
        d='M10.5056 14.9787C9.51834 14.2185 8.95204 13.0691 8.95204 11.8251C8.95204 11.6909 8.84318 11.582 8.70893 11.582C8.57468 11.582 8.46582 11.6909 8.46582 11.8251C8.46582 13.2212 9.10116 14.5111 10.209 15.364C10.2532 15.398 10.3054 15.4145 10.3571 15.4145C10.43 15.4145 10.502 15.3818 10.55 15.3197C10.6318 15.2133 10.612 15.0607 10.5056 14.9787Z'
        fill={color}
        {...boost}
      />
      <Path
        d='M2.06733 9.28602H3.95499C4.08925 9.28602 4.1981 9.17717 4.1981 9.04291C4.1981 8.90866 4.08925 8.7998 3.95499 8.7998H2.06733C1.93307 8.7998 1.82422 8.90866 1.82422 9.04291C1.82422 9.17717 1.93307 9.28602 2.06733 9.28602Z'
        fill={color}
        {...boost}
      />
      <Path
        d='M2.91113 11.3027C2.91113 11.4369 3.01999 11.5458 3.15424 11.5458H5.38512C5.51937 11.5458 5.62823 11.4369 5.62823 11.3027C5.62823 11.1684 5.51937 11.0596 5.38512 11.0596H3.15424C3.01999 11.0596 2.91113 11.1684 2.91113 11.3027Z'
        fill={color}
        {...boost}
      />
    </Svg>
  )
}

function LampIcon({ color, size, thickness }: { color: string; size: number; thickness: number }) {
  const boost = fillBoost(color, 28, NATIVE_WEIGHT.lamp, thickness)
  return (
    <Svg {...frame(28, 28, size)} fill='none'>
      <Path
        d='M19.8815 12.6827C19.94 12.6827 19.9874 12.6353 19.9874 12.5768V12.2519H20.3017C20.3601 12.2519 20.4076 12.2046 20.4076 12.146V11.4613C20.4076 11.4027 20.3601 11.3554 20.3017 11.3554H18.5969C18.3256 9.3806 15.7623 8.17315 14.5854 7.71868C14.6038 7.66262 14.6139 7.60311 14.6139 7.54112C14.6139 7.30071 14.465 7.09406 14.2515 7.00129C14.3276 6.93499 14.3758 6.83933 14.3758 6.73258C14.3758 6.59179 14.2923 6.46979 14.1706 6.40992L14.1155 5.9719C14.3523 5.91909 14.5293 5.70813 14.5293 5.45545V5.42014C14.5293 5.12771 14.2923 4.89062 13.9998 4.89062C13.7073 4.89062 13.4702 5.12771 13.4702 5.42014V5.45545C13.4702 5.70813 13.6473 5.91909 13.884 5.9719L13.8289 6.40992C13.7071 6.46986 13.6237 6.59179 13.6237 6.73258C13.6237 6.83933 13.6719 6.93492 13.7478 7.00129C13.5346 7.09399 13.3856 7.30064 13.3856 7.54112C13.3856 7.60304 13.3958 7.66262 13.4141 7.71868C12.2372 8.17315 9.6738 9.3806 9.40261 11.3554H7.6977C7.63924 11.3554 7.5918 11.4027 7.5918 11.4613V12.146C7.5918 12.2046 7.63924 12.2519 7.6977 12.2519H8.01195V12.5768C8.01195 12.6353 8.0594 12.6827 8.11786 12.6827H8.3488V24.1402H8.11786C8.0594 24.1402 8.01195 24.1876 8.01195 24.2461V24.5707H7.6977C7.63924 24.5707 7.5918 24.6181 7.5918 24.6766V25.3616C7.5918 25.4202 7.63924 25.4675 7.6977 25.4675H9.95825C11.1987 27.1613 13.9998 27.9998 13.9998 27.9998C13.9998 27.9998 16.8009 27.1613 18.0414 25.4675H20.3018C20.3603 25.4675 20.4077 25.4202 20.4077 25.3616V24.6766C20.4077 24.6181 20.3603 24.5707 20.3018 24.5707H19.9876V24.2461C19.9876 24.1876 19.9401 24.1402 19.8817 24.1402H19.6508V12.6827H19.8815ZM11.3909 23.4153H9.49906V16.1385C9.49906 14.3927 10.4448 13.2488 10.4448 13.2488C10.4448 13.2488 11.3908 14.3927 11.3908 16.1385V23.4153H11.3909ZM15.6483 23.4153H12.351V16.1385C12.351 14.3927 13.9998 13.2488 13.9998 13.2488C13.9998 13.2488 15.6483 14.3927 15.6483 16.1385V23.4153H15.6483ZM18.5003 23.4153H16.6085V16.1385C16.6085 14.3927 17.5543 13.2488 17.5543 13.2488C17.5543 13.2488 18.5002 14.3927 18.5002 16.1385V23.4153H18.5003Z'
        fill={color}
        {...boost}
      />
      <Path
        d='M13.9992 2.75691C14.2918 2.75691 14.5288 2.51983 14.5288 2.22739V2.1594C14.5288 1.86697 14.2918 1.62988 13.9992 1.62988C13.7067 1.62988 13.4697 1.86697 13.4697 2.1594V2.22739C13.4697 2.51976 13.7067 2.75691 13.9992 2.75691Z'
        fill={color}
        {...boost}
      />
      <Path
        d='M13.9992 1.12696C14.2918 1.12696 14.5288 0.889946 14.5288 0.597439V0.529519C14.5288 0.237083 14.2918 0 13.9992 0C13.7067 0 13.4697 0.237083 13.4697 0.529519V0.597439C13.4697 0.889875 13.7067 1.12696 13.9992 1.12696Z'
        fill={color}
        {...boost}
      />
      <Path
        d='M13.9992 4.3877C14.2918 4.3877 14.5288 4.15062 14.5288 3.85818V3.79026C14.5288 3.49783 14.2918 3.26074 13.9992 3.26074C13.7067 3.26074 13.4697 3.49783 13.4697 3.79026V3.85818C13.4697 4.15055 13.7067 4.3877 13.9992 4.3877Z'
        fill={color}
        {...boost}
      />
    </Svg>
  )
}

function JournalIcon({ color, size, thickness }: { color: string; size: number; thickness: number }) {
  const sw = strokeUnits(28, thickness)
  return (
    <Svg {...frame(28, 33, size)} fill='none'>
      <Path
        d='M26.2823 23.6758H5.3302C3.33511 23.6758 1.71777 25.2932 1.71777 27.2883C1.71777 29.2834 3.33511 30.9008 5.3302 30.9008H26.2823'
        stroke={color}
        strokeWidth={sw}
        strokeLinecap='round'
      />
      <Path
        d='M26.2824 30.9008C24.2873 30.9008 22.6699 29.2834 22.6699 27.2883C22.6699 25.2932 24.2873 23.6758 26.2824 23.6758'
        stroke={color}
        strokeWidth={sw}
        strokeLinecap='round'
      />
      <Path
        d='M18.2382 15.0052C17.4213 16.361 15.9349 17.2677 14.2367 17.2677C11.6585 17.2677 9.56836 15.1776 9.56836 12.5992C9.56836 10.901 10.4751 9.41457 11.8308 8.59766'
        stroke={color}
        strokeWidth={sw}
        strokeLinecap='round'
      />
      <Path
        d='M16.167 10.6699H16.18'
        stroke={color}
        strokeWidth={sw}
        strokeLinecap='round'
        strokeLinejoin='round'
      />
      <Path
        d='M1.71777 27.2877V7.05753C1.71777 4.26433 3.98205 2 6.77517 2H21.2249C24.018 2 26.2823 4.26433 26.2823 7.05753V23.6751'
        stroke={color}
        strokeWidth={sw}
        strokeLinecap='round'
        strokeLinejoin='round'
      />
    </Svg>
  )
}

function HandsIcon({ color, size, thickness }: { color: string; size: number; thickness: number }) {
  const sw = strokeUnits(25, thickness)
  return (
    <Svg {...frame(25, 19, size)} fill='none'>
      <Path
        d='M20.9 8.9L17.3 12.5M20.9 8.9V4.1C20.9 2.11177 22.5118 0.5 24.5 0.5V8.56736C24.5 9.93858 23.9835 11.2595 23.0535 12.2671L18.9198 16.7452C17.8873 17.8638 16.4342 18.5 14.9118 18.5H12.5V14.3292C12.5 12.783 13.1563 11.3093 14.3056 10.2749L15.9772 8.77054C17.3914 7.4977 19.5546 7.55459 20.9 8.9Z'
        stroke={color}
        strokeWidth={sw}
        strokeLinecap='round'
        strokeLinejoin='round'
      />
      <Path
        d='M4.1 8.9L7.7 12.5M4.1 8.9V4.1C4.1 2.11177 2.48822 0.5 0.5 0.5V8.56736C0.5 9.93858 1.01646 11.2595 1.94653 12.2671L6.08015 16.7452C7.11273 17.8638 8.56582 18.5 10.0882 18.5H12.5V14.3292C12.5 12.783 11.8437 11.3093 10.6944 10.2749L9.02282 8.77054C7.60856 7.4977 5.44541 7.55459 4.1 8.9Z'
        stroke={color}
        strokeWidth={sw}
        strokeLinecap='round'
        strokeLinejoin='round'
      />
    </Svg>
  )
}
