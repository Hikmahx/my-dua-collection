import { ShareTilesRow, type ActionTile } from '@/components/share/share-tiles-row'
import { useT } from '@/hooks/use-t'
import type { ShareCardController } from '@/hooks/use-share-card'
import { SOCIAL_TARGETS } from '@/lib/share/social-targets'

interface ShareActionsRowProps {
  card: ShareCardController
  /** Opens the card editor. */
  onOpenCard: () => void
}

/**
 * The row at the bottom of a dua's share sheet: Save image, Copy text and Card (the editor) first, then the apps the
 * card picture can go to (WhatsApp, Instagram, Facebook, X, Telegram, Messenger), then More (the system share sheet,
 * which lists every other app).
 */
export function ShareActionsRow({ card, onOpenCard }: ShareActionsRowProps) {
  const t = useT()

  const tiles: ActionTile[] = [
    { id: 'save', label: t('share.action.save'), icon: 'download-outline', onPress: card.saveImage },
    { id: 'copy', label: t('share.action.copy'), icon: 'copy-outline', onPress: card.copyText },
    { id: 'card', label: t('share.action.card'), icon: 'color-palette-outline', onPress: onOpenCard },
    ...SOCIAL_TARGETS.map((target) => ({
      id: target.id,
      label: target.label,
      icon: target.icon,
      color: target.color,
      onPress: () => card.shareToApp(target),
    })),
    { id: 'more', label: t('share.action.more'), icon: 'ellipsis-horizontal', onPress: card.shareWithSystemSheet },
  ]

  return <ShareTilesRow tiles={tiles} busy={card.busy} alwaysEnabled={['card']} />
}
