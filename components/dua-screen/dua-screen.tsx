import { useT } from '@/hooks/use-t'
import { DuaBottomBar } from '@/components/dua-screen/dua-bottom-bar'
import { DuaModals, type DuaModalKind } from '@/components/dua-screen/dua-modals'
import { DuaPage } from '@/components/dua-screen/dua-page'
import { DuaProgressBar } from '@/components/dua-screen/dua-progress-bar'
import { DuaSidebar } from '@/components/dua-screen/dua-sidebar'
import { SaveToCollectionSheet } from '@/components/dua-screen/save-to-collection-sheet'
import { BackButton } from '@/components/ui/back-button'
import { ScreenHeader } from '@/components/ui/screen-header'
import { useCollections } from '@/hooks/use-collections'
import { useDuaPager } from '@/hooks/use-dua-pager'
import { useDuaScreenColors } from '@/hooks/use-dua-screen-colors'
import { getUserCollectionIdsOfDua } from '@/lib/collection-utils'
import { toggleFavorite, type Dua } from '@/redux/reducers/duasSlice'
import { Feather } from '@expo/vector-icons'
import { useState } from 'react'
import { FlatList, Pressable, View } from 'react-native'
import { useDispatch } from 'react-redux'

interface DuaScreenProps {
  /** The collection name (or "Favorites"), shown in the header. */
  title: string
  /** The duas to swipe through, in order. */
  duas: Dua[]
  initialIndex: number
  onBack: () => void
}

/**
 * One dua at a time, full screen. Swipe to the next or previous dua, tap the counter to count
 * down the repeats (the next dua slides in when it reaches 0). The + in the bottom bar opens the
 * "Save to collection" sheet, the kebab icon opens a sidebar with the Appearance and Language
 * settings, and share and info open dialogs.
 */
export function DuaScreen(props: DuaScreenProps) {
  // The pager needs a dua to show, so an empty list renders nothing
  if (props.duas.length === 0) return null
  return <DuaScreenContent {...props} />
}

function DuaScreenContent({ title, duas, initialIndex, onBack }: DuaScreenProps) {
  const c = useDuaScreenColors()
  const dispatch = useDispatch()
  const t = useT()
  const { listRef, width, index, dua, repeat, remaining, tap, onSwipeEnd } = useDuaPager(duas, initialIndex)
  const [modal, setModal] = useState<DuaModalKind | null>(null)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [saveSheetOpen, setSaveSheetOpen] = useState(false)
  const { userCollections } = useCollections()
  const isSaved = getUserCollectionIdsOfDua(dua.id, userCollections).length > 0

  return (
    <View style={{ flex: 1, backgroundColor: c.body }}>
      <ScreenHeader
        title={title}
        bottomPadding={14}
        left={<BackButton onPress={onBack} color={c.icon} />}
        right={
          <Pressable
            onPress={() => setSidebarOpen(true)}
            hitSlop={12}
            accessibilityRole='button'
            accessibilityLabel={t('tabs.settings')}
          >
            <Feather name='more-vertical' size={22} color={c.icon} />
          </Pressable>
        }
      />
      <DuaProgressBar progress={(index + 1) / duas.length} />

      <FlatList
        ref={listRef}
        data={duas}
        keyExtractor={(item) => item.id}
        horizontal
        pagingEnabled // one dua per swipe; also stops you swiping before the first or after the last
        bounces={false}
        overScrollMode='never'
        showsHorizontalScrollIndicator={false}
        initialScrollIndex={initialIndex}
        getItemLayout={(_, i) => ({ length: width, offset: width * i, index: i })}
        onMomentumScrollEnd={onSwipeEnd}
        renderItem={({ item, index: position }) => (
          <DuaPage
            dua={item}
            position={position + 1}
            total={duas.length}
            width={width}
            onOpenVirtue={() => setModal('info')}
          />
        )}
      />

      <DuaBottomBar
        remaining={remaining}
        progress={1 - remaining / repeat}
        onTap={tap}
        isFavorite={dua.isFavorite}
        isSaved={isSaved}
        onSave={() => setSaveSheetOpen(true)}
        onToggleFavorite={() => dispatch(toggleFavorite(dua.id))}
        onShare={() => setModal('share')}
        onInfo={() => setModal('info')}
      />

      <DuaModals kind={modal} dua={dua} onClose={() => setModal(null)} />
      <DuaSidebar visible={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <SaveToCollectionSheet dua={dua} visible={saveSheetOpen} onClose={() => setSaveSheetOpen(false)} />
    </View>
  )
}
