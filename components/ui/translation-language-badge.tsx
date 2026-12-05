import { getLanguage } from '@/constants/languages'
import { useT } from '@/hooks/use-t'
import { isTranslationInOtherLanguage, type ShownTranslation } from '@/lib/dua-utils'
import tw from '@/lib/tailwind'
import { Text, View, type StyleProp, type ViewStyle } from 'react-native'

interface TranslationLanguageBadgeProps {
  /** What `getShownTranslation` returned for the dua. */
  shown: ShownTranslation
  /** The translation language chosen in Settings. */
  chosen: string
  color: string
  style?: StyleProp<ViewStyle>
}

/** A tiny language tag ("FR") for a translation that is not in the language chosen in Settings. Nothing when it is. */
export function TranslationLanguageBadge({ shown, chosen, color, style }: TranslationLanguageBadgeProps) {
  const t = useT()
  if (!isTranslationInOtherLanguage(shown, chosen)) return null
  return (
    <View
      accessible
      accessibilityLabel={t('translation.shownIn', { language: getLanguage(shown.language).nativeName })}
      style={[tw`self-start h-[16px] px-[6px] rounded-full justify-center border`, { borderColor: color }, style]}
    >
      <Text style={[tw`font-nunito-bold text-[9px]`, { color }]}>{shown.language.toUpperCase()}</Text>
    </View>
  )
}
