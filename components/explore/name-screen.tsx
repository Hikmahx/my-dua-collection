import { ArticleLayout } from '@/components/explore/article-layout'
import { ArabicText } from '@/components/ui/arabic-text'
import { ConfirmModal } from '@/components/ui/confirm-modal'
import { RichText } from '@/components/ui/rich-text'
import { exploreTheme } from '@/constants/explore-theme'
import { NAME_SOURCE } from '@/constants/name-source'
import type { ExploreArticle } from '@/data'
import { useColorScheme } from '@/hooks/use-color-scheme'
import { useLocalizedData } from '@/hooks/use-localized-data'
import { useT } from '@/hooks/use-t'
import tw from '@/lib/tailwind'
import { openBrowserAsync } from 'expo-web-browser'
import { useState } from 'react'
import { Image, Pressable, Text, View } from 'react-native'

/** The "Ya Rahman," (or "Ya Qaabid, Ya Baasit,") a dua opens with, shown in gold. */
const INVOCATION = /^(?:Ya [^,]+,\s*)+/

function Divider({ color }: { color: string }) {
  const line = <View style={[tw`flex-1 h-[1px]`, { backgroundColor: color }]} />
  return (
    <View style={tw`flex-row items-center my-[16px]`}>
      {line}
      <View style={[tw`w-[4px] h-[4px] rounded-full mx-[8px]`, { backgroundColor: color }]} />
      {line}
    </View>
  )
}

/** One Name of Allah: the name in its arch, the explanation and the sample dua. */
export function NameScreen({ name }: { name: ExploreArticle }) {
  const c = exploreTheme[useColorScheme() === 'dark' ? 'dark' : 'light']
  const t = useT()
  const { namesOfAllah } = useLocalizedData()
  const [sourceOpen, setSourceOpen] = useState(false)

  const number = namesOfAllah.findIndex((item) => item.id === name.id) + 1
  const invocation = name.dua?.match(INVOCATION)?.[0] ?? ''

  const visitSource = () => {
    setSourceOpen(false)
    openBrowserAsync(NAME_SOURCE.url)
  }

  return (
    <ArticleLayout title={`${number}. ${name.title.replace('-', ' ')}`} padding={8}>
      <View style={[tw`p-[16px]`, { backgroundColor: c.card }]}>
        <View style={tw`w-full max-w-[420px] self-center`}>
          <View style={{ aspectRatio: 328 / 140 }}>
            <Image
              source={require('@/assets/images/names-arch.png')}
              style={tw`absolute w-full h-full`}
              resizeMode='contain'
            />
            <View style={tw`flex-1 justify-end items-center`}>
              <ArabicText size={40} color={c.gold} style={tw`text-center`}>
                {name.arabic}
              </ArabicText>
            </View>
          </View>
        </View>

        <Text style={[tw`font-berkshire text-[20px] leading-[28px] text-center mt-[8px]`, { color: c.rowTitle }]}>
          {name.title}
        </Text>
        <Text style={[tw`font-nunito text-[11px] text-center mt-[4px]`, { color: c.rowPreview }]}>{name.meaning}</Text>

        <Divider color={c.divider} />
        <RichText html={name.body} color={c.rowPreview} size={12.5} />

        {name.dua && (
          <>
            <Divider color={c.divider} />
            <View style={tw`flex-row items-center justify-between mb-[12px]`}>
              <Text style={[tw`font-nunito-extrabold text-[17px]`, { color: c.rowTitle }]}>{t('explore.dua')}</Text>
              <Pressable
                onPress={() => setSourceOpen(true)}
                hitSlop={10}
                accessibilityRole='button'
                style={({ pressed }) => [
                  tw`rounded-full px-[22px] py-[5px]`,
                  { backgroundColor: c.duaBox, opacity: pressed ? 0.7 : 1 },
                ]}
              >
                <Text style={[tw`font-nunito text-[11px]`, { color: c.gold }]}>{t('explore.source')}</Text>
              </Pressable>
            </View>
            <View style={[tw`p-[12px]`, { backgroundColor: c.duaBox }]}>
              <Text style={[tw`font-nunito text-[11.5px] leading-[19px]`, { color: c.rowPreview }]}>
                <Text style={{ color: c.gold }}>{invocation}</Text>
                {name.dua.slice(invocation.length)}
              </Text>
            </View>
          </>
        )}
      </View>

      <ConfirmModal
        visible={sourceOpen}
        title={NAME_SOURCE.title}
        message={t('explore.sourceMessage')}
        confirmLabel={t('explore.visitLink')}
        onConfirm={visitSource}
        onCancel={() => setSourceOpen(false)}
      />
    </ArticleLayout>
  )
}
