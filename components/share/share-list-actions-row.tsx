import { ShareTilesRow, type ActionTile } from '@/components/share/share-tiles-row'
import { useT } from '@/hooks/use-t'
import { shareTextToApp, shareTextWithSystemSheet } from '@/lib/share/social-share'
import { SOCIAL_TARGETS } from '@/lib/share/social-targets'
import { useState } from 'react'

interface ShareListActionsRowProps {
  /** The list as text: it is what every app receives. */
  text: string
  /** The name of the list, for the system share sheet. */
  title: string
}

/**
 * The apps row of a Dua journal list's share sheet. A list has no card picture and no copy button: it only keeps the
 * social apps (they get the list as text) and More.
 */
export function ShareListActionsRow({ text, title }: ShareListActionsRowProps) {
  const t = useT()
  const [busy, setBusy] = useState<string | null>(null)

  const run = async (id: string, job: () => Promise<unknown>) => {
    setBusy(id)
    try {
      await job()
    } finally {
      setBusy(null)
    }
  }

  const tiles: ActionTile[] = [
    ...SOCIAL_TARGETS.map((target) => ({
      id: target.id,
      label: target.label,
      icon: target.icon,
      color: target.color,
      onPress: () => run(target.id, () => shareTextToApp(target, text, title)),
    })),
    { id: 'more', label: t('share.action.more'), icon: 'ellipsis-horizontal' as const, onPress: () => run('more', () => shareTextWithSystemSheet(text, title)) },
  ]

  return <ShareTilesRow tiles={tiles} busy={busy} />
}
