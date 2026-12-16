import { useT } from '@/hooks/use-t'
import { DuaBottomBar } from '@/components/dua-screen/dua-bottom-bar'
import { DuaPage } from '@/components/dua-screen/dua-page'
import { DuaProgressBar } from '@/components/dua-screen/dua-progress-bar'
import { DuaSidebar } from '@/components/dua-screen/dua-sidebar'
import { SaveToCollectionSheet } from '@/components/dua-screen/save-to-collection-sheet'
import { ShareDuaSheet } from '@/components/share/share-dua-sheet'
import { BackButton } from '@/components/ui/back-button'
import { HorizontalPager } from '@/components/ui/horizontal-pager'
import { ScreenHeader } from '@/components/ui/screen-header'
import { useCollections } from '@/hooks/use-collections'
import { useCopyDua } from '@/hooks/use-copy-dua'
import { useDuaPager } from '@/hooks/use-dua-pager'
import { useDuaScreenColors } from '@/hooks/use-dua-screen-colors'
import { getUserCollectionIdsOfDua } from '@/lib/collection-utils'
import { toggleFavorite, type Dua } from '@/redux/reducers/duasSlice'
import { Feather } from '@expo/vector-icons'
import { useState } from 'react'
import { Pressable, View } from 'react-native'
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
 * settings, share opens the share sheet and copy puts the dua's text on the clipboard.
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
  const { listRef, index, dua, repeat, remaining, tap, onSwipeEnd } = useDuaPager(duas, initialIndex)
  const [shareOpen, setShareOpen] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [saveSheetOpen, setSaveSheetOpen] = useState(false)
  const { userCollections } = useCollections()
  const isSaved = getUserCollectionIdsOfDua(dua.id, userCollections).length > 0
  const copyDua = useCopyDua(dua)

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

      <HorizontalPager
        listRef={listRef}
        data={duas}
        keyExtractor={(item) => item.id}
        initialIndex={initialIndex}
        onPageChange={onSwipeEnd}
        renderPage={(item, position, width) => (
          <DuaPage
            dua={item}
            position={position + 1}
            total={duas.length}
            width={width}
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
        onShare={() => setShareOpen(true)}
        onCopy={copyDua}
      />

      <ShareDuaSheet visible={shareOpen} dua={dua} onClose={() => setShareOpen(false)} />
      <DuaSidebar visible={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <SaveToCollectionSheet dua={dua} visible={saveSheetOpen} onClose={() => setSaveSheetOpen(false)} />
    </View>
  )
}
