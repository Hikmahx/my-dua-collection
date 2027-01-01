import { SentShareRow, STATUS_LABELS } from '@/components/shares/sent-share-row'
import { SignInNotice } from '@/components/shares/sign-in-notice'
import { BackButton } from '@/components/ui/back-button'
import { ScreenHeader } from '@/components/ui/screen-header'
import { SENT_SHARES_PER_STATUS } from '@/constants/share-config'
import type { Share } from '@/data'
import { useRefreshShares } from '@/hooks/use-refresh-shares'
import { useSettingsColors } from '@/hooks/use-settings-colors'
import { useSharingBlocked, useShareInbox } from '@/hooks/use-share-inbox'
import { useT } from '@/hooks/use-t'
import { groupSentShares, sharedItemTitle } from '@/lib/shares'
import tw from '@/lib/tailwind'
import { MaterialCommunityIcons } from '@expo/vector-icons'
import { useRouter } from 'expo-router'
import { useMemo } from 'react'
import { SectionList, Text, View } from 'react-native'

/** Sent shares: what the user sent, grouped by answer (pending, accepted, declined), the latest `SENT_SHARES_PER_STATUS` of each, newest first. */
export default function SentSharesScreen() {
  const c = useSettingsColors()
  const t = useT()
  const router = useRouter()
  const { sent, resolve, userOf } = useShareInbox()
  useRefreshShares()
  const now = new Date()
  const blocked = useSharingBlocked()

  const sections = useMemo(() => groupSentShares(sent, SENT_SHARES_PER_STATUS), [sent])

  const titleOf = (share: Share) => sharedItemTitle(resolve(share))

  return (
    <View style={{ flex: 1, backgroundColor: c.body }}>
      <ScreenHeader title={t('sent.title')} bottomPadding={14} left={<BackButton onPress={() => router.back()} color={c.title} />} right={null} />

      {blocked ? (
        <SignInNotice />
      ) : (
        <SectionList
          sections={sections}
          keyExtractor={(share) => share.id}
          showsVerticalScrollIndicator={false}
          stickySectionHeadersEnabled={false}
          contentContainerStyle={sections.length === 0 ? tw`flex-1` : tw`pt-2 pb-10`}
          renderSectionHeader={({ section }) => (
            <Text style={[tw`font-nunito-extrabold text-[13px] px-6 pt-4 pb-2`, { color: c.accent }]}>
              {t(STATUS_LABELS[section.status])} · {section.data.length}
            </Text>
          )}
          renderItem={({ item: share }) => <SentShareRow share={share} recipient={userOf(share.recipientId)} title={titleOf(share)} now={now} />}
          ListEmptyComponent={
            <View style={tw`flex-1 items-center justify-center px-[40px]`}>
              <MaterialCommunityIcons name='send-outline' size={48} color={c.muted} />
              <Text style={[tw`font-nunito-bold text-[16px] mt-[14px]`, { color: c.title }]}>{t('sent.empty')}</Text>
              <Text style={[tw`font-nunito text-[13px] leading-[19px] text-center mt-[6px]`, { color: c.muted }]}>{t('sent.emptyBody')}</Text>
            </View>
          }
        />
      )}
    </View>
  )
}
