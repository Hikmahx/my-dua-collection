import { ShareSheet } from '@/components/share/share-sheet'
import { canShareDuaWithKindred } from '@/lib/shares'
import type { CardSource } from '@/hooks/use-share-card'
import type { Dua } from '@/redux/reducers/duasSlice'
import { useMemo } from 'react'

interface ShareDuaSheetProps {
  visible: boolean
  dua: Dua
  onClose: () => void
}

/** The Share sheet of the Dua screen: the generic sheet (see ShareSheet) with the dua's card. */
export function ShareDuaSheet({ visible, dua, onClose }: ShareDuaSheetProps) {
  const source = useMemo<CardSource>(() => ({ kind: 'dua', dua }), [dua])

  return (
    <ShareSheet
      visible={visible}
      onClose={onClose}
      source={source}
      target={{ type: 'dua', id: dua.id }}
      kindredAllowed={canShareDuaWithKindred(dua)}
      available={{
        showTransliteration: !!dua.transliteration?.trim(),
        showTranslation: Object.values(dua.translations).some((text) => text.trim().length > 0),
        showReference: !!dua.source,
      }}
    />
  )
}
