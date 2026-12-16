import { themeColors as p, withAlpha } from '@/constants/theme-colors'

/**
 * Explore screen colors for both modes. Shared colors come from the palette
 * (theme-colors.ts); only values specific to this screen are written out here.
 */
export const exploreTheme = {
  dark: {
    label: p.lightGrayishText,
    icon: p.brightGold,
    iconBox: withAlpha(p.darkGrayishBorder, 0.55), // rounded square behind each icon
    // 3x3 cells alternate: #043340 @ 50%  /  #063743 @ 70%
    cellA: 'rgba(4, 51, 64, 0.5)',
    cellB: 'rgba(6, 55, 67, 0.7)',
    gridLine: withAlpha(p.darkGrayishBorder, 0.55),
    specialBorder: p.brightGold, // the special occasion's block: gold border, greener icon box, gold label
    specialIconBox: withAlpha(p.softEmerald, 0.3),
    specialBadge: p.brightGold,
    searchBand: 'transparent', // strip behind the search bar
    // topic list + article screens
    backIcon: p.lightGrayishText,
    rowTitle: p.lightGrayishText,
    rowPreview: '#A2B5B8',
    chevron: '#7F9CA3',
    arabic: '#D5BD7D', // the Arabic name on the right of a Names of Allah row
    card: 'rgba(4, 51, 64, 0.9)', // behind an article's text
    bodyText: p.lightGrayishText,
    // Name of Allah screen
    gold: '#C9AD65',
    divider: 'rgba(201, 173, 101, 0.3)',
    duaBox: 'rgba(0, 0, 0, 0.18)',
    // theme filter on the Names list: a badge, and the badge when ticked
    badgeBg: 'rgba(255, 255, 255, 0.05)',
    badgeActiveBg: '#C9AD65',
    badgeActiveText: p.darkEmerald,
  },
  light: {
    label: p.darkText,
    icon: p.brightGold, // gold icon on a solid emerald box
    iconBox: p.darkEmerald,
    cellA: withAlpha(p.lightBg, 0.5), // frosts the pattern behind
    cellB: withAlpha(p.lightBg, 0.5),
    gridLine: p.veryLightGrayishBorder,
    specialBorder: p.brightGold,
    specialIconBox: p.darkEmerald,
    specialBadge: p.darkGold,
    searchBand: '#EDEDED',
    backIcon: p.darkText,
    rowTitle: p.darkText,
    rowPreview: '#4A4A4A',
    chevron: '#8A8A8A',
    arabic: p.darkEmerald,
    card: withAlpha(p.lightBg, 0.9),
    bodyText: p.darkText,
    gold: p.darkEmerald,
    divider: withAlpha(p.darkGold, 0.35),
    duaBox: withAlpha(p.darkEmerald, 0.06),
    badgeBg: withAlpha(p.lightBg, 0.5),
    badgeActiveBg: p.darkEmerald,
    badgeActiveText: p.lightBg,
  },
} as const
