import { useT } from '@/hooks/use-t'
import FavoriteIcon from '@/components/icons/favorite-icon'
import { TapCounter } from '@/components/ui/tap-counter'
import { useDuaScreenColors } from '@/hooks/use-dua-screen-colors'
import { Feather } from '@expo/vector-icons'
import type { ReactNode } from 'react'
import { Pressable, View } from 'react-native'
import { useScreenInsets } from '@/hooks/use-screen-insets'

const BAR_HEIGHT = 80
const COUNTER_SIZE = 94

// Where each icon is centred, as a share of the screen width (measured on the design)
const ICON_POSITIONS = { save: 8, heart: 28.3, share: 75.7, copy: 89.3 }

interface DuaBottomBarProps {
  /** What the counter shows: the taps still to go, and how far along the arc is. */
  remaining: number
  progress: number
  onTap: () => void
  isFavorite: boolean
  /** True when the dua is in one of the user's collections (the + is drawn in the accent color). */
  isSaved: boolean
  /** Opens the "Save to collection" sheet. */
  onSave: () => void
  onToggleFavorite: () => void
  onShare: () => void
  /** Copies the dua as text. */
  onCopy: () => void
}

function BarIcon({
  position,
  label,
  onPress,
  children,
}: {
  /** Centre of the icon as a % of the bar's width. */
  position: number
  label: string
  onPress: () => void
  children: ReactNode
}) {
  return (
    <View
      style={{
        position: 'absolute',
        top: 0,
        bottom: 0,
        left: `${position}%`,
        width: 44,
        marginLeft: -22,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Pressable onPress={onPress} hitSlop={10} accessibilityRole='button' accessibilityLabel={label}>
        {children}
      </Pressable>
    </View>
  )
}

/**
 * The bottom bar: save-to-collection (+) and favorite on the left, share and copy on the right, and the counter in
 * the middle, sitting half over the bar. The counter counts down to 0 for this dua. The icons sit at
 * fixed shares of the width, so they stay where the design has them on any screen.
 */
export function DuaBottomBar({
  remaining,
  progress,
  onTap,
  isFavorite,
  isSaved,
  onSave,
  onToggleFavorite,
  onShare,
  onCopy,
}: DuaBottomBarProps) {
  const t = useT()
  const c = useDuaScreenColors()
  const insets = useScreenInsets()
  const barHeight = BAR_HEIGHT + insets.bottom

  return (
    // as tall as the bar plus the half of the counter above it, so the whole counter takes touches
    <View style={{ height: barHeight + COUNTER_SIZE / 2 }}>
      <View
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          height: barHeight,
          paddingBottom: insets.bottom,
          backgroundColor: c.bar,
        }}
      >
        <View style={{ height: BAR_HEIGHT }}>
          <BarIcon position={ICON_POSITIONS.save} label={t('bar.saveToCollection')} onPress={onSave}>
            <Feather name='plus-circle' size={24} color={isSaved ? c.accent : c.icon} />
          </BarIcon>
          <BarIcon
            position={ICON_POSITIONS.heart}
            label={isFavorite ? t('bar.removeFavorite') : t('bar.addFavorite')}
            onPress={onToggleFavorite}
          >
            {/* filled and red when it is a favorite, just an outline when it is not */}
            <FavoriteIcon size={24} filled={isFavorite} color={isFavorite ? c.favorite : c.icon} />
          </BarIcon>
          <BarIcon position={ICON_POSITIONS.share} label={t('common.share')} onPress={onShare}>
            <Feather name='share-2' size={24} color={c.icon} />
          </BarIcon>
          <BarIcon position={ICON_POSITIONS.copy} label={t('bar.copy')} onPress={onCopy}>
            <Feather name='copy' size={24} color={c.icon} />
          </BarIcon>
        </View>
      </View>

      <View style={{ position: 'absolute', top: 0, alignSelf: 'center' }}>
        <TapCounter
          value={remaining}
          progress={progress}
          onTap={onTap}
          size={COUNTER_SIZE}
          colors={c}
          accessibilityLabel={t('bar.remaining', { remaining })}
        />
      </View>
    </View>
  )
}
