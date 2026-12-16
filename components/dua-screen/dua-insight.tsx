import { RichText } from '@/components/ui/rich-text'
import { useDuaScreenColors } from '@/hooks/use-dua-screen-colors'
import { useT } from '@/hooks/use-t'
import { infoToPlainText } from '@/lib/rich-text'
import tw from '@/lib/tailwind'
import { Text, View } from 'react-native'

interface DuaInsightProps {
  /** The dua's `info` field (HTML from the rich editor). */
  info?: string
}

/**
 * The "Insight" box under the translation: the dua's `info`, with a thin accent line on its left.
 * A dua with no info (or info with no text in it) shows nothing at all.
 */
export function DuaInsight({ info }: DuaInsightProps) {
  const c = useDuaScreenColors()
  const t = useT()
  if (!info || !infoToPlainText(info).trim()) return null

  return (
    <View
      style={[
        tw`mt-[40px] px-[14px] py-[14px]`,
        { backgroundColor: c.insightBg, borderLeftWidth: 1, borderLeftColor: c.insightBorder },
      ]}
    >
      <Text style={[tw`font-nunito-semibold text-[14px] mb-[6px]`, { color: c.insightTitle }]}>{t('duaPage.insight')}</Text>
      <RichText html={info} color={c.insightText} size={12} />
    </View>
  )
}
