import { DestructiveDialog } from '@/components/collection-edit/destructive-dialog'
import { SelectActionBar } from '@/components/collection-edit/select-action-bar'
import { SelectCircle } from '@/components/collection-edit/select-circle'
import { ExploreBackdrop } from '@/components/explore/explore-backdrop'
import { JournalAddDuasDialog } from '@/components/journal/journal-add-duas-dialog'
import { JournalBottomButton } from '@/components/journal/journal-bottom-button'
import { JournalHeaderActions } from '@/components/journal/journal-header-actions'
import { JournalHint } from '@/components/journal/journal-hint'
import { JournalReorderPane } from '@/components/journal/journal-reorder-pane'
import { JournalTextDialog } from '@/components/journal/journal-text-dialog'
import { ShareJournalSheet } from '@/components/share/share-journal-sheet'
import { BackButton } from '@/components/ui/back-button'
import { ScreenHeader } from '@/components/ui/screen-header'
import { MAX_JOURNAL_DUA_LENGTH, MAX_JOURNAL_LIST_NAME_LENGTH, type JournalDua } from '@/constants/journal'
import { useDeleteConfirm } from '@/hooks/use-delete-confirm'
import { useJournal } from '@/hooks/use-journal'
import { useJournalColors } from '@/hooks/use-journal-colors'
import { useJournalMode } from '@/hooks/use-journal-mode'
import { useT } from '@/hooks/use-t'
import { useToast } from '@/hooks/use-toast'
import { copyText } from '@/lib/clipboard'
import { journalBullets } from '@/lib/journal-utils'
import { isNameTaken } from '@/lib/names'
import tw from '@/lib/tailwind'
import type { FilterMenuOption } from '@/lib/types'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { useEffect, useState } from 'react'
import { Pressable, ScrollView, Text, View } from 'react-native'

const REORDER_ROW_HEIGHT = 64

/**
 * One list of the Dua journal, as bullet points. The three dots offer Rename list, Add dua, Select duas (a tick circle
 * on every bullet and a Delete bar, like selecting duas in a collection), Copy list (every dua as a bullet point), Share list (kindred and the social apps) and Reorder duas (a
 * grip on every bullet). Tapping a bullet edits it; "Add dua" at the bottom adds one or several at once.
 */
export function JournalListScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const c = useJournalColors()
  const router = useRouter()
  const t = useT()
  const toast = useToast()
  const { lists, renameList, addDuas, editDua, removeDuas, reorderDuas } = useJournal()
  const list = lists.find((item) => item.id === id)
  const [renaming, setRenaming] = useState(false)
  const [adding, setAdding] = useState(false)
  const [editing, setEditing] = useState<JournalDua | null>(null)
  const confirm = useDeleteConfirm<JournalDua>()
  const [sharing, setSharing] = useState(false)

  const duaCount = list?.duas.length ?? 0
  const { mode, setMode, done, selectedIds, toggle } = useJournalMode(list?.duas.map((dua) => dua.id) ?? [])
  const selecting = mode === 'select'
  const selected = list?.duas.filter((dua) => selectedIds.includes(dua.id)) ?? []

  // the list is gone (deleted): leave the screen
  useEffect(() => {
    if (!list) router.back()
  }, [list, router])

  if (!list) return <View style={{ flex: 1, backgroundColor: c.body }} />

  const deleteSelected = () => {
    confirm.close()
    removeDuas(list.id, confirm.items.map((dua) => dua.id))
    toast.success(t('journal.duasDeleted', { count: confirm.items.length }))
    done()
  }

  const menu: FilterMenuOption[] = [
    { id: 'rename', label: t('journal.renameList'), icon: 'pencil-outline', onSelect: () => setRenaming(true) },
    { id: 'add', label: t('journal.addDua'), icon: 'plus', onSelect: () => setAdding(true) },
    ...(duaCount > 0
      ? [
          { id: 'select', label: t('journal.deleteDuas'), icon: 'checkbox-multiple-marked-outline' as const, onSelect: () => setMode('select') },
          {
            id: 'copy',
            label: t('journal.copyList'),
            icon: 'content-copy' as const,
            onSelect: async () => {
              await copyText(journalBullets(list.duas))
              toast.success(t('journal.copied'))
            },
          },
          { id: 'share', label: t('journal.shareList'), icon: 'share-variant-outline' as const, onSelect: () => setSharing(true) },
        ]
      : []),
    ...(duaCount > 1 ? [{ id: 'reorder', label: t('journal.reorderDuas'), icon: 'swap-vertical' as const, onSelect: () => setMode('reorder') }] : []),
  ]

  const bullet = <View style={[tw`w-[8px] h-[8px] rounded-full mr-[14px]`, { backgroundColor: c.accent }]} />

  return (
    <View style={{ flex: 1, backgroundColor: c.body }}>
      <ScreenHeader
        title={list.name}
        subtitle={selecting ? t('list.selectedCount', { count: selected.length }) : t('collection.duaCount', { count: duaCount })}
        bottomPadding={12}
        left={<BackButton onPress={() => router.back()} color={c.icon} />}
        right={<JournalHeaderActions mode={mode} options={menu} onDone={done} />}
      />

      <ExploreBackdrop>
        {mode === 'reorder' ? (
          <JournalReorderPane
            items={list.duas}
            onReorder={(ids) => reorderDuas(list.id, ids)}
            getLabel={(dua) => dua.text}
            rowHeight={REORDER_ROW_HEIGHT}
            emptyMessage={t('journal.emptyList')}
            renderRow={(dua, last, handle) => (
              <View style={[tw`flex-1 flex-row items-center pl-[16px] pr-[4px]`, { backgroundColor: c.card, borderBottomWidth: last ? 0 : 1, borderBottomColor: c.divider }]}>
                {bullet}
                {/* the rows of a drag list are all one height, so a long dua is cut to two lines while arranging */}
                <Text numberOfLines={2} style={[tw`flex-1 font-nunito text-[15px] leading-[21px]`, { color: c.title }]}>
                  {dua.text}
                </Text>
                {handle}
              </View>
            )}
          />
        ) : (
          <ScrollView contentContainerStyle={tw`px-[8px] py-[16px] flex-grow`} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps='handled'>
            {selecting && <JournalHint text={t('journal.selectDuasHint')} />}
            {duaCount === 0 ? (
              <Text style={[tw`font-nunito text-[14px] leading-[20px] text-center mt-[32px] px-[24px]`, { color: c.muted }]}>{t('journal.emptyList')}</Text>
            ) : (
              // the box is only as tall as the duas in it
              <View style={[tw`px-[16px]`, selecting && tw`mt-[12px]`, { backgroundColor: c.card }]}>
                {list.duas.map((dua, index) => {
                  const checked = selectedIds.includes(dua.id)
                  return (
                    <View key={dua.id} style={{ borderBottomWidth: index === duaCount - 1 ? 0 : 1, borderBottomColor: c.divider }}>
                      <Pressable
                        onPress={() => (selecting ? toggle(dua.id) : setEditing(dua))}
                        accessibilityRole={selecting ? 'checkbox' : 'button'}
                        accessibilityState={selecting ? { checked } : undefined}
                        accessibilityLabel={dua.text}
                        accessibilityHint={selecting ? undefined : t('journal.editDuaTitle')}
                        style={({ pressed }) => [tw`flex-row items-start py-[14px]`, { opacity: pressed ? 0.7 : 1 }]}
                      >
                        <View style={[tw`w-[8px] h-[8px] rounded-full mr-[14px] mt-[8px]`, { backgroundColor: c.accent }]} />
                        <Text style={[tw`flex-1 font-nunito text-[16px] leading-[23px]`, { color: c.title }]}>{dua.text}</Text>
                        {selecting && (
                          <View style={tw`self-center ml-[12px]`}>
                            <SelectCircle selected={checked} />
                          </View>
                        )}
                      </Pressable>
                    </View>
                  )
                })}
              </View>
            )}
          </ScrollView>
        )}
      </ExploreBackdrop>

      {selecting && (
        <SelectActionBar
          count={selected.length}
          removeLabel={t('journal.deleteDuasButton', { count: selected.length })}
          onRemove={() => confirm.ask(selected)}
        />
      )}

      {mode === 'view' && <JournalBottomButton label={t('journal.addDua')} onPress={() => setAdding(true)} />}

      <JournalTextDialog
        visible={renaming}
        title={t('journal.renameListTitle')}
        initialText={list.name}
        placeholder={t('journal.listName')}
        maxLength={MAX_JOURNAL_LIST_NAME_LENGTH}
        getError={(name) => (isNameTaken(name, lists.filter((other) => other.id !== list.id).map((other) => other.name)) ? t('journal.nameTaken') : null)}
        onSave={(name) => {
          renameList(list.id, name)
          setRenaming(false)
        }}
        onCancel={() => setRenaming(false)}
      />

      <JournalAddDuasDialog
        visible={adding}
        onSave={(texts) => {
          addDuas(list.id, texts)
          setAdding(false)
          toast.success(t('journal.duasAdded', { count: texts.length }))
        }}
        onCancel={() => setAdding(false)}
      />

      <JournalTextDialog
        visible={!!editing}
        title={t('journal.editDuaTitle')}
        initialText={editing?.text ?? ''}
        placeholder={t('journal.duaPlaceholder')}
        maxLength={MAX_JOURNAL_DUA_LENGTH}
        multiline
        onSave={(text) => {
          if (editing) editDua(list.id, editing.id, text)
          setEditing(null)
        }}
        onCancel={() => setEditing(null)}
      />

      <DestructiveDialog
        visible={confirm.visible}
        title={t('journal.deleteDuasTitle', { count: confirm.items.length })}
        body={t('journal.deleteDuasBody', { count: confirm.items.length })}
        confirmLabel={t('journal.deleteDuasConfirm', { count: confirm.items.length })}
        keepLabel={t('journal.keepDuas', { count: confirm.items.length })}
        onConfirm={deleteSelected}
        onKeep={confirm.close}
      />

      <ShareJournalSheet visible={sharing} list={list} onClose={() => setSharing(false)} />
    </View>
  )
}
