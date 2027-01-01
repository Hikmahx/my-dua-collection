import { ConfirmModal } from '@/components/ui/confirm-modal'
import { MAX_COLLECTION_NAME_LENGTH } from '@/constants/collections'
import type { Share } from '@/data'
import { useCollections } from '@/hooks/use-collections'
import { useKindredActions } from '@/hooks/use-kindred-actions'
import { useSettingsColors } from '@/hooks/use-settings-colors'
import { useT } from '@/hooks/use-t'
import { useToast } from '@/hooks/use-toast'
import {
  COLLECTION_NAME_ERROR_KEYS,
  createCollectionId,
  isCollectionNameTaken,
  validateCollectionName,
} from '@/lib/collection-utils'
import { buildReceivedCollection, suggestCollectionName, type SharedCollectionItem } from '@/lib/shares'
import tw from '@/lib/tailwind'
import type { AppDispatch } from '@/redux/store'
import { receiveSharedCollection } from '@/redux/thunks'
import { useState, type ReactElement } from 'react'
import { Text, TextInput } from 'react-native'
import { useDispatch } from 'react-redux'

interface Pending {
  share: Share
  item: SharedCollectionItem
  name: string
  error: string | null
}

/**
 * Accepting a shared collection, with the name check (the recipient already has a collection with that name, case
 * and extra spaces ignored, see `isCollectionNameTaken`). With a free name it is added at once. On a duplicate
 * the dialog (`modal`: render it once in the screen) asks for another name, starting from a free suggestion like
 * "Morning (2)", so both collections are kept; cancelling adds nothing and the share stays pending. The duas
 * that are not built in are copied with it, and the share only becomes "accepted" once the collection is in.
 */
export function useAcceptCollection(): { accept: (share: Share, item: SharedCollectionItem) => void; modal: ReactElement } {
  const c = useSettingsColors()
  const t = useT()
  const toast = useToast()
  const dispatch = useDispatch<AppDispatch>()
  const actions = useKindredActions()
  const { userCollections } = useCollections()
  const [pending, setPending] = useState<Pending | null>(null)

  /** False when it can be tried again. */
  const add = async (share: Share, item: SharedCollectionItem, name: string) => {
    const { collection, copies } = buildReceivedCollection(item, share.senderId, createCollectionId(), name)
    const result = await actions.acceptShare(share, () => ({ duas: copies, collection }))
    if (!result) return false
    if (result === 'failed') {
      toast.error(t('inbox.answerFailed'))
      return false
    }
    if (result === 'rejected') {
      toast.info(t('inbox.shareGone'))
      return true
    }
    if (!dispatch(receiveSharedCollection(collection, copies))) {
      toast.error(t('inbox.collectionUnavailable'))
      return false
    }
    toast.success(t('inbox.addedCollection', { name }))
    return true
  }

  const accept = (share: Share, item: SharedCollectionItem) => {
    if (!isCollectionNameTaken(item.name, userCollections)) add(share, item, item.name)
    else setPending({ share, item, name: suggestCollectionName(item.name, userCollections, MAX_COLLECTION_NAME_LENGTH), error: null })
  }

  const confirm = async () => {
    if (!pending) return
    const result = validateCollectionName(pending.name, userCollections)
    if (result.error) return setPending({ ...pending, error: t(COLLECTION_NAME_ERROR_KEYS[result.error]) })
    if (await add(pending.share, pending.item, result.name)) setPending(null)
  }

  const modal = (
    <ConfirmModal
      visible={!!pending}
      title={t('inbox.dupCollectionTitle')}
      message={t('inbox.dupCollectionMessage', { name: pending?.item.name ?? '' })}
      confirmLabel={t('inbox.addCollection')}
      cancelLabel={t('common.cancel')}
      onConfirm={confirm}
      onCancel={() => setPending(null)}
    >
      <TextInput
        autoFocus
        value={pending?.name ?? ''}
        onChangeText={(name) => setPending((current) => (current ? { ...current, name, error: null } : current))}
        maxLength={MAX_COLLECTION_NAME_LENGTH}
        placeholder={t('inbox.collectionName')}
        placeholderTextColor={c.muted}
        returnKeyType='done'
        onSubmitEditing={confirm}
        accessibilityLabel={t('inbox.collectionName')}
        style={[tw`h-[46px] rounded-[12px] border px-[12px] font-nunito text-[14px]`, { backgroundColor: c.field, borderColor: c.fieldBorder, color: c.title }]}
      />
      {!!pending?.error && <Text style={[tw`font-nunito text-[11px] mt-[6px]`, { color: c.danger }]}>{pending.error}</Text>}
    </ConfirmModal>
  )

  return { accept, modal }
}
