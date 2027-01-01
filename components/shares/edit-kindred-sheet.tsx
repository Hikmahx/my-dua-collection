import { AvatarCircle } from '@/components/avatar/avatar-circle'
import { GroupChips } from '@/components/share/group-chips'
import { BottomSheet } from '@/components/ui/bottom-sheet'
import { ConfirmModal } from '@/components/ui/confirm-modal'
import { GoldButton } from '@/components/ui/gold-button'
import { PillButton } from '@/components/ui/pill-button'
import type { KindredGroup } from '@/data'
import { useKindredActions } from '@/hooks/use-kindred-actions'
import { useShareColors } from '@/hooks/use-share-colors'
import { useT } from '@/hooks/use-t'
import { useToast } from '@/hooks/use-toast'
import { shortName, userName, type KindredEntry } from '@/lib/kindred'
import tw from '@/lib/tailwind'
import { useEffect, useRef, useState } from 'react'
import { Text, View } from 'react-native'

interface EditKindredSheetProps {
  /** The person being edited. The sheet is open while this is set. */
  entry: KindredEntry | null
  onClose: () => void
}

/** Changes the groups of one kindred, or removes them from the kindred. Groups are only saved with the Save button. */
export function EditKindredSheet({ entry, onClose }: EditKindredSheetProps) {
  const c = useShareColors()
  const t = useT()
  const toast = useToast()
  const actions = useKindredActions()
  const [groups, setGroups] = useState<KindredGroup[]>([])
  const [confirmingRemove, setConfirmingRemove] = useState(false)

  // keep showing the last person while the sheet slides down
  const shown = useRef<KindredEntry | null>(entry)
  if (entry) shown.current = entry
  const current = shown.current

  useEffect(() => {
    if (entry) setGroups(entry.groups)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only when another person is opened
  }, [entry?.user.id])

  const toggle = (group: KindredGroup) =>
    setGroups((list) => (list.includes(group) ? list.filter((item) => item !== group) : [...list, group]))

  const save = async () => {
    if (!current) return
    if (!(await actions.updateKindredGroups(current.user.id, groups))) return toast.error(t('kindred.saveFailed'))
    toast.success(t('kindred.updated'))
    onClose()
  }

  const remove = async () => {
    if (!current) return
    setConfirmingRemove(false)
    if (!(await actions.removeKindred(current.user.id))) return toast.error(t('kindred.saveFailed'))
    toast.success(t('kindred.removed', { name: shortName(current.user) }))
    onClose()
  }

  return (
    <BottomSheet visible={!!entry} onClose={onClose} backgroundColor={c.sheetBg} handleColor={c.handle}>
      {current && (
        <View style={tw`items-center px-[24px] pt-[8px] pb-[20px]`}>
          <AvatarCircle config={current.user.avatar} size={72} />
          <Text style={[tw`font-nunito-bold text-[17px] mt-[10px]`, { color: c.text }]}>{userName(current.user)}</Text>

          <Text style={[tw`font-nunito-semibold text-[12px] self-start mt-[18px] mb-[4px]`, { color: c.muted }]}>{t('kindred.groups')}</Text>
          <GroupChips selected={groups} onToggle={toggle} />

          <View style={tw`self-stretch mt-[18px]`}>
            <GoldButton label={t('kindred.save')} onPress={save} />
            <PillButton
              label={t('kindred.remove')}
              onPress={() => setConfirmingRemove(true)}
              backgroundColor='transparent'
              textColor={c.danger}
              borderColor={c.rowBorder}
              style={tw`mt-[10px]`}
            />
          </View>
        </View>
      )}

      <ConfirmModal
        visible={confirmingRemove}
        title={t('kindred.removeTitle', { name: current ? shortName(current.user) : '' })}
        message={t('kindred.removeMessage')}
        confirmLabel={t('kindred.remove')}
        cancelLabel={t('common.cancel')}
        onConfirm={remove}
        onCancel={() => setConfirmingRemove(false)}
      />
    </BottomSheet>
  )
}
