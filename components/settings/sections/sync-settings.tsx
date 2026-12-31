import { SettingsGroup, type SettingsVariant } from '@/components/settings/settings-group'
import { SettingsRow } from '@/components/settings/settings-row'
import { ToggleSwitch } from '@/components/settings/toggle-switch'
import { useSettingsColors } from '@/hooks/use-settings-colors'
import { useSyncActions } from '@/hooks/use-sync-actions'
import { useSyncStatus } from '@/hooks/use-sync-status'
import { useSyncTimeText } from '@/hooks/use-sync-text'
import { useT } from '@/hooks/use-t'
import { useRouter } from 'expo-router'
import { ActivityIndicator } from 'react-native'

/**
 * Backup & sync. A guest sees one row that leads to signing in. A signed-in user gets "Sync automatically" (with "Wi-Fi
 * only" under it while it is on) and a Sync now row that says when the last sync was and how much is still waiting.
 */
export function SyncSettings({ variant }: { variant?: SettingsVariant }) {
  const t = useT()
  const c = useSettingsColors()
  const router = useRouter()
  const status = useSyncStatus()
  const actions = useSyncActions()
  const time = useSyncTimeText()

  if (!status.signedIn) {
    return (
      <SettingsGroup title={t('sync.title')} variant={variant}>
        <SettingsRow
          icon='cloud-upload-outline'
          title={t('sync.guestTitle')}
          subtitle={t('sync.guestSubtitle')}
          onPress={() => router.push('/profile')}
        />
      </SettingsGroup>
    )
  }

  const syncing = status.status === 'syncing'

  // "Last synced 5 min ago · 3 changes waiting", or what the sync is waiting for, or that the last one failed
  const first =
    status.status === 'failed'
      ? t('sync.failed')
      : status.blockedBy === 'wifi'
        ? t('sync.waitingWifi')
        : status.blockedBy === 'offline'
          ? t('sync.waitingInternet')
          : status.lastSyncedAt
            ? t('sync.lastSynced', { when: time.when(status.lastSyncedAt) })
            : t('sync.neverSynced')
  const second =
    status.unsynced.count > 0
      ? t('sync.pending', { count: status.unsynced.count })
      : status.unsyncedListCount > 0
        ? t('journal.unsyncedCount', { count: status.unsyncedListCount })
        : status.lastSyncedAt
        ? t('sync.upToDate')
        : t('sync.nothingToBackUp')

  return (
    <SettingsGroup title={t('sync.title')} variant={variant}>
      <SettingsRow
        icon='cloud-sync-outline'
        title={t('sync.auto')}
        subtitle={t('sync.autoSubtitle')}
        control={<ToggleSwitch value={status.auto} onValueChange={actions.setAuto} accessibilityLabel={t('sync.auto')} />}
      />
      {status.auto && (
        <SettingsRow
          icon='wifi'
          title={t('sync.wifiOnly')}
          subtitle={t('sync.wifiOnlySubtitle')}
          control={
            <ToggleSwitch value={status.wifiOnly} onValueChange={actions.setWifiOnly} accessibilityLabel={t('sync.wifiOnly')} />
          }
        />
      )}
      <SettingsRow
        icon='sync'
        title={syncing ? t('sync.syncing') : t('sync.syncNow')}
        subtitle={`${first} · ${second}`}
        onPress={syncing ? undefined : () => void actions.syncNow()}
        chevron={false}
        control={syncing ? <ActivityIndicator color={c.accent} /> : undefined}
      />
    </SettingsGroup>
  )
}
