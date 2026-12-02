import { useT } from '@/hooks/use-t'
import { CollectionIcon, type CollectionIconKey } from '@/components/icons/collection-icons'
import { themeColors } from '@/constants/theme-colors'
import { useColorScheme } from '@/hooks/use-color-scheme'
import tw from '@/lib/tailwind'
import { MaterialCommunityIcons } from '@expo/vector-icons'
import { Pressable, Text, View } from 'react-native'

/** The card is at least this tall (the Home grid's reorder mode lays the cards out at exactly this height). */
export const COLLECTION_CARD_HEIGHT = 90

export interface CollectionCardProps {
  title: string
  count: number
  iconKey: CollectionIconKey
  /** The special occasion's collection, fixed in the first place on Home: gold border and a pin. */
  pinned?: boolean
  onPress?: () => void
}

/** Reusable card for a dua collection (title, count, icon, soft wave pattern). */
export function CollectionCard({
  title,
  count,
  iconKey,
  pinned = false,
  onPress,
}: CollectionCardProps) {
  const isDark = useColorScheme() === 'dark'
  const t = useT()

  return (
    // Outer view: background + shadow. Inner Pressable clips the wave pattern.
    <View
      style={[
        tw`w-full rounded-2xl ${isDark ? 'bg-very-dark-bg' : 'bg-white border-light-grayish-bg'}`,
        {
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: isDark ? 0 : 0.07,
          shadowRadius: 8,
          elevation: isDark ? 0 : 2,
        },
        pinned && { borderWidth: 1, borderColor: themeColors.brightGold },
      ]}
    >
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [
          tw`rounded-2xl overflow-hidden pt-[14px] pb-2 px-[10px]`,
          { minHeight: COLLECTION_CARD_HEIGHT },
          { opacity: pressed ? 0.7 : 1 },
        ]}
      >
        <Text
          numberOfLines={1}
          style={[
            tw`font-berkshire text-[18px] ${isDark ? 'text-white' : 'text-dark-text'}`,
            { lineHeight: 20, paddingRight: pinned ? 20 : 0 },
          ]}
        >
          {title}
        </Text>
        <Text
          style={[
            tw`font-nunito text-[12px] mt-3 ${isDark ? 'text-light-grayish-text-muted' : 'text-dark-grayish-text'}`,
            { lineHeight: 14 },
          ]}
        >
          {t('collection.duaCount', { count })}
        </Text>

        {pinned && (
          <View style={tw`absolute right-[9px] top-[12px]`} accessibilityLabel={t('special.pinned')}>
            <MaterialCommunityIcons name='pin' size={15} color={themeColors.brightGold} />
          </View>
        )}

        {/* icon box sits ~46pt from the top and 9pt from the right, like the design */}
        <View
          style={tw`absolute right-[9px] bottom-[12px] w-[30px] h-[28px] items-center justify-center`}
        >
          <CollectionIcon name={iconKey} size={29} />
        </View>
      </Pressable>
    </View>
  )
}
