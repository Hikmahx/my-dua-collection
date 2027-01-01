import { AvatarCircle } from '@/components/avatar/avatar-circle'
import { SharedItemPreview } from '@/components/shares/shared-item-preview'
import { PillButton } from '@/components/ui/pill-button'
import type { Share } from '@/data'
import { useSettingsColors } from '@/hooks/use-settings-colors'
import { useT } from '@/hooks/use-t'
import { shortName, type PersonCard } from '@/lib/kindred'
import { timeAgo } from '@/lib/reminders/format'
import { SHARE_TEXT_KEYS, type SharedItem } from '@/lib/shares'
import tw from '@/lib/tailwind'
import { Pressable, Text, View } from 'react-native'

interface ShareRequestCardProps {
  share: Share
  /** Who sent it. Missing when that person is not known. */
  sender: PersonCard | undefined
  /** What was sent, or null when it can no longer be found (then it can only be declined). */
  item: SharedItem | null
  now: Date
  onAccept: () => void
  onDecline: () => void
  onBlock: () => void
}

/** One pending share of the inbox: who sent what and when, a preview, and Accept and Decline. */
export function ShareRequestCard({ share, sender, item, now, onAccept, onDecline, onBlock }: ShareRequestCardProps) {
  const c = useSettingsColors()
  const t = useT()
  const name = sender ? shortName(sender) : t('inbox.unknownSender')
  const action = t(SHARE_TEXT_KEYS[share.type].sent)

  return (
    <View style={[tw`mx-6 mb-3 rounded-2xl p-4`, { backgroundColor: c.card }]}>
      <View style={tw`flex-row items-center mb-3`}>
        {sender ? (
          <AvatarCircle config={sender.avatar} size={40} />
        ) : (
          <View style={[tw`w-[40px] h-[40px] rounded-full`, { backgroundColor: c.avatarBg }]} />
        )}
        <View style={tw`flex-1 ml-3`}>
          <Text numberOfLines={1} style={[tw`font-nunito-bold text-[14px]`, { color: c.title }]}>
            {name} <Text style={tw`font-nunito text-[14px]`}>{action}</Text>
          </Text>
          <Text style={[tw`font-nunito text-[11px] mt-[2px]`, { color: c.muted }]}>{timeAgo(share.createdAt, now, t)}</Text>
        </View>
      </View>

      <SharedItemPreview item={item} type={share.type} />

      <View style={tw`flex-row mt-4`}>
        <PillButton
          label={t('inbox.decline')}
          onPress={onDecline}
          backgroundColor='transparent'
          textColor={c.title}
          borderColor={c.divider}
          style={tw`flex-1 mr-[8px]`}
        />
        <PillButton label={t('inbox.accept')} onPress={onAccept} disabled={!item} backgroundColor={c.accent} textColor={c.body} style={tw`flex-1 ml-[8px]`} />
      </View>
      <Pressable onPress={onBlock} hitSlop={8} accessibilityRole='button' accessibilityLabel={t('block.confirmTitle', { name })} style={tw`self-center mt-3`}>
        <Text style={[tw`font-nunito-semibold text-[12px]`, { color: c.muted }]}>{t('block.block')}</Text>
      </Pressable>
    </View>
  )
}
