import { Colors } from '@/constants/theme'
import { themeColors as p, withAlpha } from '@/constants/theme-colors'

/** Colors of the Dua journal screens (the lists and a list's duas), for both modes. */
export const journalTheme = {
  dark: {
    body: Colors.dark.screenBody,
    card: '#042B36', // the box the lists and a list's duas sit in
    title: p.lightGrayishText,
    muted: '#A2B5B8',
    accent: '#D9BC76', // bullets, the gold text of the bottom button
    divider: withAlpha('#A2B5B8', 0.2),
    chevron: '#7F9CA3',
    icon: p.lightGrayishText,
    handle: '#A2B5B8',
    barBorder: withAlpha('#A2B5B8', 0.2),
    barBg: Colors.dark.screenBody,
    buttonBg: '#083541',
    buttonText: '#D9BC76',
  },
  light: {
    body: Colors.light.screenBody,
    card: withAlpha(p.lightBg, 0.9),
    title: p.darkText,
    muted: '#626C67',
    accent: p.darkEmerald,
    divider: '#E4EBE8',
    chevron: '#8A8A8A',
    icon: p.darkText,
    handle: '#626C67',
    barBorder: '#E4EBE8',
    barBg: Colors.light.screenBody,
    buttonBg: p.darkEmerald,
    buttonText: '#FFFFFF',
  },
} as const
