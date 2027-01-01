import { AvatarCircle } from '@/components/avatar/avatar-circle'
import type { Share, ShareStatus } from '@/data'
import { useSettingsColors } from '@/hooks/use-settings-colors'
import { useT } from '@/hooks/use-t'
import { shortName, type PersonCard } from '@/lib/kindred'
import { timeAgo } from '@/lib/reminders/format'
import { SHARE_TEXT_KEYS } from '@/lib/shares'
import tw from '@/lib/tailwind'
import type { TranslationKey } from '@/locales'
import { MaterialCommunityIcons } from '@expo/vector-icons'
import { Text, View } from 'react-native'

export const STATUS_LABELS: Record<ShareStatus, TranslationKey> = {
  pending: 'sent.status.pending',
  accepted: 'sent.status.accepted',
  declined: 'sent.status.declined',
}

interface SentShareRowProps {
  share: Share
  /** Who it was sent to. Missing when that person is not known. */
  recipient: PersonCard | undefined
  /** The dua's title or the collection's name, or null when it can no longer be found. */
  title: string | null
  now: Date
}

/** One share the user sent: who got it, what it was, when, and how they answered. */
export function SentShareRow({ share, recipient, title, now }: SentShareRowProps) {
  const c = useSettingsColors()
  const t = useT()
  const statusColor = share.status === 'accepted' ? c.accent : share.status === 'declined' ? c.danger : c.muted
  const statusIcon = share.status === 'accepted' ? 'check-circle-outline' : share.status === 'declined' ? 'close-circle-outline' : 'clock-outline'
  const when = timeAgo(share.respondedAt ?? share.createdAt, now, t)
  const recipientName = recipient ? shortName(recipient) : t('sent.unknownUser')

  return (
    <View
      accessible
      accessibilityLabel={`${title ?? t('sent.unavailable')}. ${t('sent.toPerson', { name: recipientName })}. ${t(STATUS_LABELS[share.status])}`}
      style={[tw`flex-row items-center mx-6 mb-2 rounded-2xl px-4 py-3`, { backgroundColor: c.card }]}
    >
      {recipient ? <AvatarCircle config={recipient.avatar} size={40} /> : <View style={[tw`w-[40px] h-[40px] rounded-full`, { backgroundColor: c.avatarBg }]} />}
      <View style={tw`flex-1 mx-3`}>
        <Text numberOfLines={1} style={[tw`font-nunito-bold text-[14px]`, { color: c.title }]}>
          {title ?? t('sent.unavailable')}
        </Text>
        <Text numberOfLines={1} style={[tw`font-nunito text-[12px] mt-[2px]`, { color: c.muted }]}>
          {t(SHARE_TEXT_KEYS[share.type].toPerson, { name: recipientName })} · {when}
        </Text>
      </View>
      <View style={tw`items-center`}>
        <MaterialCommunityIcons name={statusIcon} size={22} color={statusColor} />
        <Text style={[tw`font-nunito-semibold text-[10px] mt-[2px]`, { color: statusColor }]}>{t(STATUS_LABELS[share.status])}</Text>
      </View>
    </View>
  )
}
