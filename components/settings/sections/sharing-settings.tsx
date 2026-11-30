import { SettingsGroup, type SettingsVariant } from '@/components/settings/settings-group'
import { SettingsRow } from '@/components/settings/settings-row'
import { useKindred } from '@/hooks/use-kindred'
import { usePendingShareCount } from '@/hooks/use-share-inbox'
import { useT } from '@/hooks/use-t'
import { useRouter } from 'expo-router'

/** Sharing: Shared with you (how many are waiting), Kindred (how many people) and Sent shares. */
export function SharingSettings({ variant }: { variant?: SettingsVariant }) {
  const t = useT()
  const router = useRouter()
  const waiting = usePendingShareCount()
  const { entries } = useKindred()

  return (
    <SettingsGroup title={t('sharing.title')} variant={variant}>
      <SettingsRow
        icon='inbox-arrow-down-outline'
        title={t('inbox.title')}
        subtitle={waiting > 0 ? t('inbox.waiting', { count: waiting }) : t('inbox.empty')}
        onPress={() => router.push('/shared-with-you')}
      />
      <SettingsRow
        icon='account-group-outline'
        title={t('kindred.title')}
        subtitle={entries.length > 0 ? t('kindred.count', { count: entries.length }) : t('kindred.subtitleEmpty')}
        onPress={() => router.push('/kindred')}
      />
      <SettingsRow icon='send-outline' title={t('sent.title')} subtitle={t('sent.subtitle')} onPress={() => router.push('/sent-shares')} />
    </SettingsGroup>
  )
}
