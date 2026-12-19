import { useT } from '@/hooks/use-t'
import { CollectionIcon, type CollectionIconKey } from '@/components/icons/collection-icons'
import FeaturedBannerHandsIcon from '@/components/icons/featured-banner-hands-icon'
import { ArabicText } from '@/components/ui/arabic-text'
import { useResponsive } from '@/hooks/use-responsive'
import { themeColors } from '@/constants/theme-colors'
import tw from '@/lib/tailwind'
import React, { useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { BannerBackground } from './banner-background'
import { BannerGradient } from './banner-gradient'

interface FeaturedDuaBannerProps {
  title: string
  arabicText: string
  translation: string
  onPress?: () => void
  onMoreInfo?: () => void
  reference?: string
  /** While a special occasion is on, its icon takes the mosque's place in the artwork. */
  artIconKey?: CollectionIconKey
}

const RADIUS = 22
/** The dua title's font size: a little smaller on small phones (`isCompact`, see hooks/use-responsive.ts). */
const TITLE_FONT_SIZE = { regular: 12, compact: 9 } as const

const FeaturedDuaBanner = ({
  title,
  arabicText,
  translation,
  onPress,
  onMoreInfo,
  reference,
  artIconKey,
}: FeaturedDuaBannerProps) => {
  // The artwork is sized from the measured card, so it always spans the full width.
  const [size, setSize] = useState({ width: 0, height: 150 })
  const t = useT()
  const { isCompact } = useResponsive()

  return (
    // Outer view: shadow only (iOS drops shadows on views that clip their children)
    <View
      onLayout={(e) => {
        // Only react to real size changes, so other things on the screen
        // (like the backup reminder) can never make the artwork redraw differently.
        const width = Math.round(e.nativeEvent.layout.width)
        const height = Math.round(e.nativeEvent.layout.height)
        setSize((prev) => (prev.width === width && prev.height === height ? prev : { width, height }))
      }}
      style={[
        tw`w-full bg-dark-emerald`,
        {
          minHeight: 150,
          borderRadius: RADIUS,
        },
        { boxShadow: '0px 6px 14px rgba(0,0,0,0.18)' },
      ]}
    >
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [
          tw`flex-1 overflow-hidden`,
          { borderRadius: RADIUS, opacity: pressed ? 0.9 : 1 },
        ]}
      >
        <BannerGradient style={StyleSheet.absoluteFill} />
        <View pointerEvents='none' style={StyleSheet.absoluteFill}>
          {size.width > 0 && (
            <BannerBackground cardWidth={size.width} cardHeight={size.height} showMosque={!artIconKey} />
          )}
          {artIconKey && (
            <View style={[tw`absolute right-[22px] bottom-[18px]`, { opacity: 0.28 }]}>
              <CollectionIcon name={artIconKey} color={themeColors.brightGold} size={96} />
            </View>
          )}
        </View>

        <View
          style={{
            width: 500,
            maxWidth: '73%', // keep text clear of the mosque on narrow phones
            paddingLeft: 17,
            paddingTop: 21,
            paddingBottom: 14,
            flexGrow: 1, // fills the card, so the reference below can sit at the bottom of a short dua too
          }}
        >
          <View style={tw`flex-row items-center gap-2 mb-2.5`}>
            <FeaturedBannerHandsIcon size={16} color='white' />
            <Text style={[tw`text-white font-nunito flex-1`, { fontSize: TITLE_FONT_SIZE[isCompact ? 'compact' : 'regular'] }]}>
              {title}
            </Text>
          </View>

          <ArabicText size={20} color='white' style={{ lineHeight: 27, textAlign: 'left', paddingTop: 8}}>
            {arabicText}
          </ArabicText>
          <Text
            style={[
              tw`text-white font-nunito opacity-90 text-[10px] my-1`,
              { lineHeight: 14 },
            ]}
          >
            {translation}
          </Text>
          {/* marginTop auto pushes the reference to the bottom of the card; paddingTop keeps a gap when the dua is long */}
          {reference ? (
            <View style={{ marginTop: 'auto', paddingTop: 4 }}>
              <Text style={tw`text-white font-berkshire opacity-90 text-[7px]`}>{reference}</Text>
            </View>
          ) : null}

          {onMoreInfo && (
            <Pressable
              onPress={onMoreInfo}
              style={tw`rounded-full px-4 py-2 self-start mt-3 bg-white/20`}
            >
              <Text style={tw`text-white text-xs font-nunito-semibold`}>{t('banner.moreInfo')}</Text>
            </Pressable>
          )}
        </View>
      </Pressable>
    </View>
  )
}

export { FeaturedDuaBanner }
