import { CollectionIcon } from '@/components/icons/collection-icons'
import { ArabicText } from '@/components/ui/arabic-text'
import type { ShareTarget } from '@/data'
import { useSettingsColors } from '@/hooks/use-settings-colors'
import { useT } from '@/hooks/use-t'
import { TranslationLanguageBadge } from '@/components/ui/translation-language-badge'
import { formatSourceLine, getShownTranslation } from '@/lib/dua-utils'
import { SHARE_TEXT_KEYS, type SharedItem } from '@/lib/shares'
import tw from '@/lib/tailwind'
import type { RootState } from '@/redux/store'
import { Text, View } from 'react-native'
import { useSelector } from 'react-redux'

interface SharedItemPreviewProps {
  /** What the share points to, or null when it can no longer be found. */
  item: SharedItem | null
  /** Says what is missing when `item` is null. */
  type: ShareTarget
}

/** The dua or collection of a share, as a small box: a dua shows its title, Arabic, translation and source; a collection its icon, name and size. */
export function SharedItemPreview({ item, type }: SharedItemPreviewProps) {
  const c = useSettingsColors()
  const t = useT()
  const language = useSelector((state: RootState) => state.settings.translationLanguage)
  const box = [tw`rounded-[12px] px-[14px] py-[12px]`, { backgroundColor: c.previewBg }]

  if (!item) {
    return (
      <View style={box}>
        <Text style={[tw`font-nunito text-[13px]`, { color: c.muted }]}>
          {t(SHARE_TEXT_KEYS[type].unavailable)}
        </Text>
      </View>
    )
  }

  if (item.type === 'journal' || item.type === 'collection') {
    return (
      <View style={[box, tw`flex-row items-center`]}>
        <View style={[tw`w-[44px] h-[44px] rounded-[10px] items-center justify-center mr-3`, { backgroundColor: c.card }]}>
          <CollectionIcon name={item.type === 'journal' ? 'journal' : item.iconKey} color={c.accent} size={22} />
        </View>
        <View style={tw`flex-1`}>
          <Text numberOfLines={1} style={[tw`font-nunito-bold text-[15px]`, { color: c.title }]}>
            {item.name}
          </Text>
          <Text style={[tw`font-nunito text-[12px] mt-[2px]`, { color: c.muted }]}>{t('collection.duaCount', { count: item.duas.length })}</Text>
        </View>
      </View>
    )
  }

  const { dua } = item
  const shown = getShownTranslation(dua, language)
  const translation = shown.text.trim()
  const source = formatSourceLine(dua)
  return (
    <View style={box}>
      <Text numberOfLines={1} style={[tw`font-nunito-bold text-[15px]`, { color: c.title }]}>
        {dua.title}
      </Text>
      <ArabicText numberOfLines={2} size={20} color={c.accent} style={tw`text-right mt-[6px]`}>
        {dua.arabicText}
      </ArabicText>
      <TranslationLanguageBadge shown={shown} chosen={language} color={c.muted} style={tw`mt-[6px]`} />
      {translation ? (
        <Text numberOfLines={2} style={[tw`font-nunito text-[12px] leading-[18px] mt-[6px]`, { color: c.muted }]}>
          {translation}
        </Text>
      ) : null}
      {source ? <Text style={[tw`font-nunito-semibold text-[11px] mt-[6px]`, { color: c.muted }]}>{source}</Text> : null}
    </View>
  )
}
