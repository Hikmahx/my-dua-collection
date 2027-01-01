import { AddKindredSheet } from '@/components/shares/add-kindred-sheet'
import { BlockedList } from '@/components/shares/blocked-list'
import { EditKindredSheet } from '@/components/shares/edit-kindred-sheet'
import { KindredRow } from '@/components/shares/kindred-row'
import { SignInNotice } from '@/components/shares/sign-in-notice'
import { BackButton } from '@/components/ui/back-button'
import { GoldButton } from '@/components/ui/gold-button'
import { ScreenHeader } from '@/components/ui/screen-header'
import { REQUIRE_SIGN_IN_TO_SHARE } from '@/constants/share-config'
import { useKindred } from '@/hooks/use-kindred'
import { useKindredActions } from '@/hooks/use-kindred-actions'
import { useProfile } from '@/hooks/use-profile'
import { useSettingsColors } from '@/hooks/use-settings-colors'
import { useT } from '@/hooks/use-t'
import { useToast } from '@/hooks/use-toast'
import type { KindredEntry } from '@/lib/kindred'
import tw from '@/lib/tailwind'
import { MaterialCommunityIcons } from '@expo/vector-icons'
import { useFocusEffect, useRouter } from 'expo-router'
import { useCallback, useState } from 'react'
import { FlatList, Pressable, Text, View } from 'react-native'

/**
 * Manage kindred: the people the user shares with, A to Z. Tap one to change their groups or remove them;
 * the + adds someone by their user code. Removing a kindred does not touch the shares already sent or received.
 */
export default function KindredScreen() {
  const c = useSettingsColors()
  const t = useT()
  const router = useRouter()
  const profile = useProfile()
  const { entries } = useKindred()
  const { refreshKindred } = useKindredActions()
  const toast = useToast()

  useFocusEffect(
    useCallback(() => {
      refreshKindred().then((ok) => {
        if (!ok) toast.error(t('kindred.loadFailed'))
      })
      // eslint-disable-next-line react-hooks/exhaustive-deps -- once each time the screen is opened
    }, [refreshKindred]),
  )
  const [editing, setEditing] = useState<KindredEntry | null>(null)
  const [adding, setAdding] = useState(false)
  const blocked = REQUIRE_SIGN_IN_TO_SHARE && !profile.isSignedIn

  return (
    <View style={{ flex: 1, backgroundColor: c.body }}>
      <ScreenHeader
        title={t('kindred.title')}
        subtitle={blocked ? undefined : t('kindred.count', { count: entries.length })}
        bottomPadding={14}
        left={<BackButton onPress={() => router.back()} color={c.title} />}
        right={
          blocked ? null : (
            <Pressable onPress={() => setAdding(true)} hitSlop={10} accessibilityRole='button' accessibilityLabel={t('kindred.add')}>
              <MaterialCommunityIcons name='account-plus-outline' size={26} color={c.title} />
            </Pressable>
          )
        }
      />

      {blocked ? (
        <SignInNotice />
      ) : (
        <FlatList
          data={entries}
          keyExtractor={(entry) => entry.user.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={entries.length === 0 ? tw`grow` : tw`pt-4 pb-10`}
          renderItem={({ item }) => <KindredRow entry={item} onPress={() => setEditing(item)} />}
          ListFooterComponent={profile.isSignedIn ? <BlockedList /> : null}
          ListEmptyComponent={
            <View style={tw`flex-1 items-center justify-center px-[40px]`}>
              <MaterialCommunityIcons name='account-group-outline' size={48} color={c.muted} />
              <Text style={[tw`font-nunito-bold text-[16px] mt-[14px]`, { color: c.title }]}>{t('kindred.empty')}</Text>
              <Text style={[tw`font-nunito text-[13px] leading-[19px] text-center mt-[6px]`, { color: c.muted }]}>{t('kindred.emptyBody')}</Text>
              <GoldButton label={t('kindred.add')} onPress={() => setAdding(true)} style={tw`self-stretch mt-[18px]`} />
            </View>
          }
        />
      )}

      <EditKindredSheet entry={editing} onClose={() => setEditing(null)} />
      <AddKindredSheet visible={adding} onClose={() => setAdding(false)} />
    </View>
  )
}
