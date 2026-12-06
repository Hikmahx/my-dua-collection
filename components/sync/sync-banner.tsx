import { GoldButton } from '@/components/ui/gold-button'
import { useSettingsColors } from '@/hooks/use-settings-colors'
import { useSyncActions } from '@/hooks/use-sync-actions'
import { useSyncStatus } from '@/hooks/use-sync-status'
import { useSyncTimeText } from '@/hooks/use-sync-text'
import { useT } from '@/hooks/use-t'
import { getSyncBanner } from '@/lib/sync-status'
import tw from '@/lib/tailwind'
import { MaterialCommunityIcons } from '@expo/vector-icons'
import { useRouter } from 'expo-router'
import { Pressable, Text, View } from 'react-native'

/**
 * Shown on Home when the library is not backed up and it matters (see `getSyncBanner` in lib/sync-status.ts):
 * a signed-in user whose changes have waited for days (Sync now), or a guest with a library worth saving (Sign in).
 * It can be closed, and then stays away for a few days (a month for the sign-in one). Draws nothing otherwise.
 */
export function SyncBanner() {
  const c = useSettingsColors()
  const t = useT()
  const router = useRouter()
  const status = useSyncStatus()
  const actions = useSyncActions()
  const time = useSyncTimeText()

  const banner = getSyncBanner({
    signedIn: status.signedIn,
    unsynced: status.unsynced,
    lastSyncedAt: status.lastSyncedAt,
    ownItemCount: status.ownItemCount,
    dismissedAt: status.bannerDismissedAt,
    now: Date.now(),
  })
  if (!banner) return null

  const syncing = status.status === 'syncing'
  const isGuest = banner.kind === 'guest'

  const title = isGuest ? t('sync.guestTitle') : t('sync.bannerStaleTitle')
  const body = isGuest
    ? t('sync.bannerGuestBody')
    : banner.neverSynced
      ? t('sync.bannerNeverBody', { count: banner.count })
      : t('sync.bannerStaleBody', { count: banner.count, date: time.date(banner.since) })

  return (
    <View style={[tw`mb-[22px] rounded-2xl p-4`, { backgroundColor: c.card, borderWidth: 1, borderColor: c.accent }]}>
      <View style={tw`flex-row items-center`}>
        <MaterialCommunityIcons
          name={isGuest ? 'cloud-upload-outline' : 'cloud-alert-outline'}
          size={22}
          color={c.accent}
          style={tw`mr-[10px]`}
        />
        <Text style={[tw`font-nunito-bold text-[14px] flex-1`, { color: c.title }]}>{title}</Text>
        <Pressable
          onPress={actions.dismissBanner}
          hitSlop={10}
          accessibilityRole='button'
          accessibilityLabel={t('common.close')}
        >
          <MaterialCommunityIcons name='close' size={20} color={c.muted} />
        </Pressable>
      </View>
      <Text style={[tw`font-nunito text-[13px] leading-[19px] mt-[8px]`, { color: c.muted }]}>{body}</Text>
      <GoldButton
        label={isGuest ? t('personal.signIn') : syncing ? t('sync.syncing') : t('sync.syncNow')}
        onPress={isGuest ? () => router.push('/profile') : () => void actions.syncNow()}
        disabled={syncing}
        style={tw`mt-[14px]`}
      />
    </View>
  )
}
