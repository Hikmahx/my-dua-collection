import { AcceptDuaSheet, type AcceptingDua } from '@/components/shares/accept-dua-sheet'
import { ShareRequestCard } from '@/components/shares/share-request-card'
import { SignInNotice } from '@/components/shares/sign-in-notice'
import { BackButton } from '@/components/ui/back-button'
import { ConfirmModal } from '@/components/ui/confirm-modal'
import { ScreenHeader } from '@/components/ui/screen-header'
import { useAcceptCollection } from '@/hooks/use-accept-collection'
import { useAcceptJournalList } from '@/hooks/use-accept-journal-list'
import { useKindredActions } from '@/hooks/use-kindred-actions'
import { useRefreshShares } from '@/hooks/use-refresh-shares'
import { useSettingsColors } from '@/hooks/use-settings-colors'
import { useShareInbox, useSharingBlocked } from '@/hooks/use-share-inbox'
import { useT } from '@/hooks/use-t'
import { shortName } from '@/lib/kindred'
import { useToast } from '@/hooks/use-toast'
import type { Share } from '@/data'
import tw from '@/lib/tailwind'
import { MaterialCommunityIcons } from '@expo/vector-icons'
import { useRouter } from 'expo-router'
import { useState } from 'react'
import { FlatList, Pressable, Text, View } from 'react-native'

/**
 * Shared with you: the duas and collections other people sent, waiting for an answer (newest first). Accept copies
 * the item into the user's library after the duplicate check (a dua asks for a collection first), Decline changes
 * nothing in their library. Either answer moves the share out of the inbox; the sender sees it in Sent shares.
 */
export default function SharedWithYouScreen() {
  const c = useSettingsColors()
  const t = useT()
  const router = useRouter()
  const toast = useToast()
  const actions = useKindredActions()
  useRefreshShares()
  const { inbox, resolve, userOf } = useShareInbox()
  const [acceptingDua, setAcceptingDua] = useState<AcceptingDua | null>(null)
  const collection = useAcceptCollection()
  const journal = useAcceptJournalList()
  const now = new Date()
  const blocked = useSharingBlocked()
  const [blocking, setBlocking] = useState<{ id: string; name: string } | null>(null)

  const block = async () => {
    if (!blocking) return
    const { id, name } = blocking
    setBlocking(null)
    if (await actions.blockSender(id)) toast.success(t('block.blocked', { name }))
    else toast.error(t('kindred.saveFailed'))
  }

  const accept = (share: Share) => {
    const item = resolve(share)
    if (!item) return
    if (item.type === 'dua') setAcceptingDua({ share, dua: item.dua })
    else if (item.type === 'journal') journal.accept(share, item)
    else collection.accept(share, item)
  }

  const decline = async (share: Share) => {
    const result = await actions.declineShare(share)
    if (result === 'done') toast.info(t('inbox.declined'))
    else if (result === 'rejected') toast.info(t('inbox.shareGone'))
    else if (result === 'failed') toast.error(t('inbox.answerFailed'))
  }

  const headerIcon = (name: 'account-group-outline' | 'send-outline', label: string, path: '/kindred' | '/sent-shares', spaced?: boolean) => (
    <Pressable
      onPress={() => router.push(path)}
      hitSlop={10}
      accessibilityRole='button'
      accessibilityLabel={label}
      style={spaced ? tw`mr-[18px]` : undefined}
    >
      <MaterialCommunityIcons name={name} size={24} color={c.title} />
    </Pressable>
  )

  return (
    <View style={{ flex: 1, backgroundColor: c.body }}>
      <ScreenHeader
        title={t('inbox.title')}
        bottomPadding={14}
        left={<BackButton onPress={() => router.back()} color={c.title} />}
        right={
          <View style={tw`flex-row items-center`}>
            {headerIcon('account-group-outline', t('inbox.openKindred'), '/kindred', true)}
            {headerIcon('send-outline', t('inbox.openSent'), '/sent-shares')}
          </View>
        }
      />

      {blocked ? (
        <SignInNotice />
      ) : (
        <FlatList
          data={inbox}
          keyExtractor={(share) => share.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={inbox.length === 0 ? tw`flex-1` : tw`pt-4 pb-10`}
          renderItem={({ item: share }) => (
            <ShareRequestCard
              share={share}
              sender={userOf(share.senderId)}
              item={resolve(share)}
              now={now}
              onAccept={() => accept(share)}
              onDecline={() => decline(share)}
              onBlock={() => {
                const sender = userOf(share.senderId)
                setBlocking({ id: share.senderId, name: sender ? shortName(sender) : t('inbox.unknownSender') })
              }}
            />
          )}
          ListEmptyComponent={
            <View style={tw`flex-1 items-center justify-center px-[40px]`}>
              <MaterialCommunityIcons name='inbox-outline' size={48} color={c.muted} />
              <Text style={[tw`font-nunito-bold text-[16px] mt-[14px]`, { color: c.title }]}>{t('inbox.empty')}</Text>
              <Text style={[tw`font-nunito text-[13px] leading-[19px] text-center mt-[6px]`, { color: c.muted }]}>{t('inbox.emptyBody')}</Text>
            </View>
          }
        />
      )}

      <AcceptDuaSheet target={acceptingDua} onClose={() => setAcceptingDua(null)} />
      {collection.modal}
      <ConfirmModal
        visible={!!blocking}
        title={t('block.confirmTitle', { name: blocking?.name ?? '' })}
        message={t('block.confirmMessage')}
        confirmLabel={t('block.block')}
        cancelLabel={t('common.cancel')}
        onConfirm={block}
        onCancel={() => setBlocking(null)}
      />
    </View>
  )
}
