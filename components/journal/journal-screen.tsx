import { DestructiveDialog } from '@/components/collection-edit/destructive-dialog'
import { SelectActionBar } from '@/components/collection-edit/select-action-bar'
import { SelectCircle } from '@/components/collection-edit/select-circle'
import { ExploreBackdrop } from '@/components/explore/explore-backdrop'
import { JournalBottomButton } from '@/components/journal/journal-bottom-button'
import { JournalHeaderActions } from '@/components/journal/journal-header-actions'
import { JournalHint } from '@/components/journal/journal-hint'
import { JournalReorderPane } from '@/components/journal/journal-reorder-pane'
import { JournalTextDialog } from '@/components/journal/journal-text-dialog'
import { BackButton } from '@/components/ui/back-button'
import { ScreenHeader } from '@/components/ui/screen-header'
import { MAX_JOURNAL_LIST_NAME_LENGTH, MAX_JOURNAL_LISTS, type NamedJournalList } from '@/constants/journal'
import { DUA_JOURNAL_TOPIC_ID } from '@/constants/explore-topics'
import { useDeleteConfirm } from '@/hooks/use-delete-confirm'
import { useExploreContent } from '@/hooks/use-explore-content'
import { useJournal } from '@/hooks/use-journal'
import { useJournalColors } from '@/hooks/use-journal-colors'
import { useJournalMode } from '@/hooks/use-journal-mode'
import { useSyncStatus } from '@/hooks/use-sync-status'
import { useT } from '@/hooks/use-t'
import { useToast } from '@/hooks/use-toast'
import { journalCountLabel } from '@/lib/journal-utils'
import { isNameTaken } from '@/lib/names'
import type { RootState } from '@/redux/store'
import tw from '@/lib/tailwind'
import type { FilterMenuOption } from '@/lib/types'
import { Feather } from '@expo/vector-icons'
import { useRouter, type Href } from 'expo-router'
import { useState } from 'react'
import { useSelector } from 'react-redux'
import { Pressable, ScrollView, Text, View } from 'react-native'

const ROW_HEIGHT = 51

/**
 * The Dua journal: the user's lists (up to 10) in a box on the Explore backdrop. Tapping a list opens it. The three
 * dots offer Select lists (a tick circle on every row and a Delete bar, like selecting duas in a collection) and
 * Reorder list (a grip on every row); "New list" at the bottom is disabled once there are 10 lists. A new journal starts with five empty lists (see PREMADE_JOURNAL_LISTS).
 */
export function JournalScreen() {
  const c = useJournalColors()
  const router = useRouter()
  const t = useT()
  const { getTopic } = useExploreContent()
  const toast = useToast()
  const { lists, canAddList, addList, removeLists, reorderLists } = useJournal()
  const { signedIn, unsyncedListCount } = useSyncStatus()
  const unsyncedListIds = useSelector((state: RootState) => state.journal.unsyncedListIds)
  const { mode, setMode, done, selectedIds, toggle } = useJournalMode(lists.map((list) => list.id))
  const [creating, setCreating] = useState(false)
  const confirm = useDeleteConfirm<NamedJournalList>()
  const selecting = mode === 'select'
  const selected = lists.filter((list) => selectedIds.includes(list.id))

  const deleteSelected = () => {
    confirm.close()
    removeLists(confirm.items.map((list) => list.id))
    toast.success(t('journal.listsDeleted', { count: confirm.items.length }))
    done()
  }

  const menu: FilterMenuOption[] = [
    ...(lists.length > 0
      ? [{ id: 'select', label: t('journal.deleteLists'), icon: 'checkbox-multiple-marked-outline' as const, onSelect: () => setMode('select') }]
      : []),
    ...(lists.length > 1 ? [{ id: 'reorder', label: t('journal.reorderList'), icon: 'swap-vertical' as const, onSelect: () => setMode('reorder') }] : []),
  ]

  const open = (list: NamedJournalList) => router.push({ pathname: '/explore/journal-list', params: { id: list.id } } as unknown as Href)

  const row = (list: NamedJournalList, last: boolean) => {
    const checked = selectedIds.includes(list.id)
    return (
      <View key={list.id} style={{ height: ROW_HEIGHT, borderBottomWidth: last ? 0 : 1, borderBottomColor: c.divider }}>
        <Pressable
          onPress={() => (selecting ? toggle(list.id) : open(list))}
          accessibilityRole={selecting ? 'checkbox' : 'button'}
          accessibilityState={selecting ? { checked } : undefined}
          accessibilityLabel={`${list.name}, ${t('collection.duaCount', { count: list.duas.length })}`}
          style={({ pressed }) => [tw`flex-1 flex-row items-center`, { opacity: pressed ? 0.7 : 1 }]}
        >
          <Text numberOfLines={1} style={[tw`flex-1 font-nunito text-[16px]`, { color: c.title }]}>
            {list.name}
          </Text>
          {signedIn && unsyncedListIds.includes(list.id) && (
            <Text style={[tw`font-nunito text-[11px] ml-[12px]`, { color: c.muted }]}>{t('journal.notSynced')}</Text>
          )}
          {selecting ? (
            <SelectCircle selected={checked} />
          ) : (
            <>
              <Text style={[tw`font-nunito text-[14px] ml-[12px] mr-[8px]`, { color: c.muted }]}>{journalCountLabel(list.duas.length)}</Text>
              <Feather name='chevron-right' size={20} color={c.chevron} />
            </>
          )}
        </Pressable>
      </View>
    )
  }

  return (
    <View style={{ flex: 1, backgroundColor: c.body }}>
      <ScreenHeader
        title={getTopic(DUA_JOURNAL_TOPIC_ID)?.label ?? ''}
        subtitle={selecting ? t('list.selectedCount', { count: selected.length }) : undefined}
        bottomPadding={16}
        left={<BackButton onPress={() => router.back()} color={c.icon} />}
        right={<JournalHeaderActions mode={mode} options={menu} onDone={done} />}
      />

      <ExploreBackdrop>
        {mode === 'reorder' ? (
          <JournalReorderPane
            items={lists}
            onReorder={reorderLists}
            getLabel={(list) => list.name}
            rowHeight={ROW_HEIGHT}
            emptyMessage={t('journal.noLists')}
            renderRow={(list, last, handle) => (
              <View style={[tw`flex-1 flex-row items-center pl-[16px] pr-[4px]`, { backgroundColor: c.card, borderBottomWidth: last ? 0 : 1, borderBottomColor: c.divider }]}>
                <Text numberOfLines={1} style={[tw`flex-1 font-nunito text-[16px]`, { color: c.title }]}>
                  {list.name}
                </Text>
                {handle}
              </View>
            )}
          />
        ) : (
          <ScrollView contentContainerStyle={tw`px-[8px] pt-[40px] pb-[24px] flex-grow`} showsVerticalScrollIndicator={false}>
            {selecting && <JournalHint text={t('journal.selectListsHint')} />}
            {unsyncedListCount > 0 && <JournalHint text={t('journal.unsyncedLists', { count: unsyncedListCount, max: MAX_JOURNAL_LISTS })} />}
            {lists.length === 0 ? (
              <Text style={[tw`font-nunito text-[14px] text-center mt-[32px]`, { color: c.muted }]}>{t('journal.noLists')}</Text>
            ) : (
              <View style={[tw`px-[16px]`, selecting && tw`mt-[12px]`, { backgroundColor: c.card }]}>{lists.map((list, index) => row(list, index === lists.length - 1))}</View>
            )}
          </ScrollView>
        )}
      </ExploreBackdrop>

      {selecting && (
        <SelectActionBar
          count={selected.length}
          removeLabel={t('journal.deleteListsButton', { count: selected.length })}
          onRemove={() => confirm.ask(selected)}
        />
      )}

      {mode === 'view' && (
        <JournalBottomButton
          label={t('journal.newList')}
          onPress={() => setCreating(true)}
          disabled={!canAddList}
          note={<Text style={[tw`font-nunito text-[12px] text-center mb-[10px]`, { color: c.muted }]}>{t('journal.limitHint', { max: MAX_JOURNAL_LISTS })}</Text>}
        />
      )}

      <JournalTextDialog
        visible={creating}
        title={t('journal.newListTitle')}
        initialText=''
        placeholder={t('journal.listName')}
        maxLength={MAX_JOURNAL_LIST_NAME_LENGTH}
        getError={(name) => (isNameTaken(name, lists.map((list) => list.name)) ? t('journal.nameTaken') : null)}
        onSave={(name) => {
          addList(name)
          setCreating(false)
        }}
        onCancel={() => setCreating(false)}
      />

      <DestructiveDialog
        visible={confirm.visible}
        title={t('journal.deleteListsTitle', { count: confirm.items.length, name: confirm.items[0]?.name ?? '' })}
        body={t('journal.deleteListsBody', { count: confirm.items.length })}
        confirmLabel={t('journal.deleteListsConfirm', { count: confirm.items.length })}
        keepLabel={t('journal.keepLists', { count: confirm.items.length })}
        onConfirm={deleteSelected}
        onKeep={confirm.close}
      />
    </View>
  )
}
