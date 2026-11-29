import { CollectionIcon } from '@/components/icons/collection-icons'
import { SharedItemPreview } from '@/components/shares/shared-item-preview'
import { BottomSheet } from '@/components/ui/bottom-sheet'
import { ConfirmModal } from '@/components/ui/confirm-modal'
import { PillButton } from '@/components/ui/pill-button'
import { NEW_COLLECTION_ICON_KEY } from '@/constants/collections'
import type { Share } from '@/data'
import { useCollections } from '@/hooks/use-collections'
import { useKindredActions } from '@/hooks/use-kindred-actions'
import { useNewCollectionInput } from '@/hooks/use-new-collection-input'
import { useSettingsColors } from '@/hooks/use-settings-colors'
import { useT } from '@/hooks/use-t'
import { useToast } from '@/hooks/use-toast'
import { createCollectionId, getDuasInCollection } from '@/lib/collection-utils'
import { findDuplicateDua } from '@/lib/share-rules'
import { buildReceivedDua } from '@/lib/shares'
import tw from '@/lib/tailwind'
import type { Dua, NewCollectionDraft } from '@/redux/reducers/duasSlice'
import type { AppDispatch, RootState } from '@/redux/store'
import { createDuaInCollections } from '@/redux/thunks'
import { MaterialCommunityIcons } from '@expo/vector-icons'
import { useEffect, useRef, useState } from 'react'
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native'
import { useDispatch, useSelector } from 'react-redux'

export interface AcceptingDua {
  share: Share
  dua: Dua
}

interface AcceptDuaSheetProps {
  /** The share being accepted. The sheet is open while this is set. */
  target: AcceptingDua | null
  onClose: () => void
}

/**
 * Accepting a shared dua: the recipient picks the collection it goes into (one of theirs, or a new one), then the
 * duplicate check runs on that collection (same source and same reference, see `findDuplicateDua`). On a
 * duplicate they can choose another collection or add it anyway. Nothing is saved until they confirm, and the
 * share only becomes "accepted" once the copy is in their library.
 */
export function AcceptDuaSheet({ target, onClose }: AcceptDuaSheetProps) {
  const c = useSettingsColors()
  const t = useT()
  const toast = useToast()
  const dispatch = useDispatch<AppDispatch>()
  const actions = useKindredActions()
  const { userCollections } = useCollections()
  const allDuas = useSelector((state: RootState) => state.duas.items)

  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [draft, setDraft] = useState<NewCollectionDraft | null>(null)
  const [duplicateIn, setDuplicateIn] = useState<string | null>(null)

  // keep showing the last share while the sheet slides down
  const shown = useRef<AcceptingDua | null>(target)
  if (target) shown.current = target
  const current = shown.current

  useEffect(() => {
    if (!target) return
    setSelectedId(null)
    setDraft(null)
    setDuplicateIn(null)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only when another share is opened
  }, [target?.share.id])

  const newCollection = useNewCollectionInput((name) => {
    const created = { id: createCollectionId(), name }
    setDraft(created)
    setSelectedId(created.id)
  })

  const close = () => {
    newCollection.close()
    onClose()
  }

  const nameOf = (id: string) => (draft?.id === id ? draft.name : userCollections.find((collection) => collection.id === id)?.name ?? '')

  /** Puts the copy in the chosen collection and marks the share accepted. */
  const save = () => {
    if (!current || !selectedId) return
    const isDraft = draft?.id === selectedId
    const copy = buildReceivedDua(current.dua, current.share.senderId)
    const saved = dispatch(createDuaInCollections(copy, isDraft ? [] : [selectedId], isDraft && draft ? [draft] : []))
    if (!saved) return
    actions.respondToShare(current.share, 'accepted')
    toast.success(t('inbox.addedDua', { collection: nameOf(selectedId) }))
    close()
  }

  const confirm = () => {
    if (!current || !selectedId) return
    if (draft?.id !== selectedId) {
      const inCollection = getDuasInCollection(selectedId, allDuas, userCollections)
      if (findDuplicateDua(current.dua, inCollection)) {
        setDuplicateIn(selectedId)
        return
      }
    }
    save()
  }

  const rows = [
    ...userCollections.map((collection) => ({
      id: collection.id,
      name: collection.name,
      iconKey: collection.iconKey,
      subtitle: t('collection.duaCount', { count: collection.duaIds.length }),
    })),
    ...(draft ? [{ id: draft.id, name: draft.name, iconKey: NEW_COLLECTION_ICON_KEY, subtitle: t('saveToCollection.newNote') }] : []),
  ]

  return (
    <BottomSheet visible={!!target} onClose={close} backgroundColor={c.body} handleColor={c.muted}>
      <Text style={[tw`font-nunito-extrabold text-[16px] px-6 pt-2`, { color: c.title }]}>{t('inbox.pickTitle')}</Text>
      <Text style={[tw`font-nunito text-[12px] px-6 mt-[3px]`, { color: c.muted }]}>{t('inbox.pickBody')}</Text>

      <ScrollView style={tw`mt-3`} contentContainerStyle={tw`px-4 pb-2`} keyboardShouldPersistTaps='handled' showsVerticalScrollIndicator={false}>
        {current && (
          <View style={tw`mb-3`}>
            <SharedItemPreview item={{ type: 'dua', dua: current.dua }} type='dua' />
          </View>
        )}

        {newCollection.creating ? (
          <View style={tw`mb-3`}>
            <View style={tw`flex-row items-center`}>
              <TextInput
                autoFocus
                value={newCollection.name}
                onChangeText={newCollection.changeName}
                maxLength={newCollection.maxLength}
                placeholder={t('newCollection.placeholder')}
                placeholderTextColor={c.muted}
                returnKeyType='done'
                onSubmitEditing={newCollection.submit}
                accessibilityLabel={t('newCollection.placeholder')}
                style={[tw`flex-1 h-[48px] rounded-[12px] border px-[12px] font-nunito text-[14px]`, { backgroundColor: c.field, borderColor: c.fieldBorder, color: c.title }]}
              />
              <Pressable onPress={newCollection.submit} hitSlop={8} accessibilityRole='button' accessibilityLabel={t('newCollection.create')} style={tw`ml-[10px]`}>
                <MaterialCommunityIcons name='check-circle' size={28} color={c.accent} />
              </Pressable>
              <Pressable onPress={newCollection.close} hitSlop={8} accessibilityRole='button' accessibilityLabel={t('newCollection.cancel')} style={tw`ml-[8px]`}>
                <MaterialCommunityIcons name='close-circle-outline' size={28} color={c.muted} />
              </Pressable>
            </View>
            {!!newCollection.error && <Text style={[tw`font-nunito text-[11px] mt-[6px]`, { color: c.danger }]}>{newCollection.error}</Text>}
          </View>
        ) : (
          <Pressable
            onPress={newCollection.open}
            accessibilityRole='button'
            accessibilityLabel={t('saveToCollection.newCollection')}
            style={({ pressed }) => [tw`flex-row items-center rounded-xl px-3 py-[10px] mb-2`, { backgroundColor: c.card, opacity: pressed ? 0.7 : 1 }]}
          >
            <View style={[tw`w-[44px] h-[44px] rounded-[10px] items-center justify-center mr-3`, { backgroundColor: c.previewBg }]}>
              <MaterialCommunityIcons name='plus' size={24} color={c.accent} />
            </View>
            <Text style={[tw`flex-1 font-nunito-semibold text-[14px]`, { color: c.accent }]}>{t('saveToCollection.newCollection')}</Text>
          </Pressable>
        )}

        {rows.length === 0 && !newCollection.creating && (
          <Text style={[tw`font-nunito text-[12px] text-center py-4 px-4`, { color: c.muted }]}>{t('inbox.pickNone')}</Text>
        )}

        {rows.map((row) => {
          const selected = selectedId === row.id
          return (
            <Pressable
              key={row.id}
              onPress={() => setSelectedId(row.id)}
              accessibilityRole='radio'
              accessibilityState={{ checked: selected }}
              accessibilityLabel={row.name}
              style={({ pressed }) => [
                tw`flex-row items-center rounded-xl px-3 py-[10px] mb-2`,
                { backgroundColor: selected ? c.previewBg : c.card, borderWidth: 1, borderColor: selected ? c.accent : 'transparent', opacity: pressed ? 0.7 : 1 },
              ]}
            >
              <View style={[tw`w-[44px] h-[44px] rounded-[10px] items-center justify-center mr-3`, { backgroundColor: c.previewBg }]}>
                <CollectionIcon name={row.iconKey} color={c.accent} size={22} />
              </View>
              <View style={tw`flex-1 pr-3`}>
                <Text numberOfLines={1} style={[tw`font-nunito-semibold text-[14px]`, { color: c.title }]}>
                  {row.name}
                </Text>
                <Text style={[tw`font-nunito text-[11px] mt-[2px]`, { color: c.muted }]}>{row.subtitle}</Text>
              </View>
              <MaterialCommunityIcons name={selected ? 'radiobox-marked' : 'radiobox-blank'} size={24} color={selected ? c.accent : c.muted} />
            </Pressable>
          )
        })}
      </ScrollView>

      <View style={tw`px-4 pt-2`}>
        <PillButton label={t('inbox.pickAdd')} onPress={confirm} disabled={!selectedId} backgroundColor={c.accent} textColor={c.body} />
      </View>

      {/* inside the sheet's modal: two native modals side by side cannot overlap on iOS */}
      <ConfirmModal
        visible={!!duplicateIn}
        title={t('inbox.dupDuaTitle')}
        message={t('inbox.dupDuaMessage', { collection: duplicateIn ? nameOf(duplicateIn) : '' })}
        confirmLabel={t('inbox.chooseAnother')}
        cancelLabel={t('inbox.addAnyway')}
        onConfirm={() => setDuplicateIn(null)}
        onCancel={() => {
          setDuplicateIn(null)
          save()
        }}
        onDismiss={() => setDuplicateIn(null)}
      />
    </BottomSheet>
  )
}
