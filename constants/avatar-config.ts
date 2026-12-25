export type AvatarGender = 'male' | 'female'

export const BEARD_STYLES = ['stubble', 'fade', 'goatee', 'full', 'long'] as const
export type BeardStyle = (typeof BEARD_STYLES)[number]

/** What the user can change about their avatar. Colors are '#RRGGBB'. */
export interface AvatarConfig {
  gender: AvatarGender
  skin: string
  hair: string
  shirt: string
  cap: string // shown on the male avatar
  hijab: string // shown on the female avatar
  undercap?: boolean // female only: an undercap (in the cap color) below the hijab
  niqab?: boolean // female only: a face cover in the hijab color
  beard?: BeardStyle | 'none' // male only, in the hair color
  moustache?: boolean // male only, in the hair color
}

export const DEFAULT_AVATAR: AvatarConfig = {
  gender: 'male',
  skin: '#B7784A',
  hair: '#00233F',
  shirt: '#08775E',
  cap: '#F6EEDC',
  hijab: '#08775E',
}

export type AvatarColorKey = 'skin' | 'hair' | 'shirt' | 'cap' | 'hijab'

/** The colors the avatar editor offers for each part, light to dark. A color that is not here (e.g. one from the backend) still shows, as an extra swatch. */
export const AVATAR_PALETTES: Record<AvatarColorKey, readonly string[]> = {
  skin: ['#FFE7D1', '#FDDBB4', '#F1C27D', '#E0AC69', '#C68642', '#B7784A', '#8D5524', '#6B4226', '#4A2C17', '#33190C'],
  hair: ['#D8D8D8', '#B08D57', '#7C7C7C', '#8B6B43', '#A0432A', '#6A4A2B', '#4B2E1B', '#00233F', '#2C1B0E', '#1A1A1A'],
  shirt: ['#F6EEDC', '#C2A462', '#8F9390', '#4A90C2', '#08775E', '#6B4E71', '#8B2E3F', '#2F4858', '#14284B', '#1A1A1A'],
  cap: ['#FFFFFF', '#F6EEDC', '#C2A462', '#8F9390', '#4A90C2', '#08775E', '#6B4E71', '#8B2E3F', '#14284B', '#1A1A1A'],
  hijab: ['#F6EEDC', '#C2A462', '#C97B8E', '#08775E', '#6B4E71', '#782C95', '#8B2E3F', '#2F4858', '#14284B', '#1A1A1A'],
}

/** The color rows of the avatar editor, in order. `gender` limits a row to one avatar (the male has a cap and visible hair, the female a hijab). */
export const AVATAR_COLOR_FIELDS: { key: AvatarColorKey; gender?: AvatarGender }[] = [
  { key: 'skin' },
  { key: 'hair', gender: 'male' },
  { key: 'shirt' },
  { key: 'cap', gender: 'male' },
  { key: 'hijab', gender: 'female' },
]
