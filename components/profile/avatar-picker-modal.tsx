import { AvatarEditor } from '@/components/profile/avatar-editor'
import { GoldButton } from '@/components/ui/gold-button'
import type { AvatarConfig } from '@/constants/avatar-config'
import { useScreenInsets } from '@/hooks/use-screen-insets'
import { useSettingsColors } from '@/hooks/use-settings-colors'
import { useT } from '@/hooks/use-t'
import tw from '@/lib/tailwind'
import { MaterialCommunityIcons } from '@expo/vector-icons'
import { useState } from 'react'
import { Modal, Platform, Pressable, ScrollView, Text, View } from 'react-native'

interface Props {
  initial: AvatarConfig
  onClose: () => void
  /** Throws when saving failed, and the picker then stays open. */
  onSave: (avatar: AvatarConfig) => Promise<void>
}

/** The pull-up avatar picker. Closing it keeps the old avatar. */
export function AvatarPickerModal({ initial, onClose, onSave }: Props) {
  const c = useSettingsColors()
  const t = useT()
  const insets = useScreenInsets()
  const [avatar, setAvatar] = useState(initial)
  const [saving, setSaving] = useState(false)
  const [failed, setFailed] = useState(false)

  const save = async () => {
    setSaving(true)
    setFailed(false)
    try {
      await onSave(avatar)
    } catch {
      setFailed(true)
      setSaving(false)
    }
  }

  return (
    <Modal visible animationType='slide' presentationStyle='pageSheet' onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: c.body, paddingTop: Platform.OS === 'ios' ? 0 : insets.top }}>
        <View style={tw`flex-row items-center px-4 py-3`}>
          <View style={tw`w-10`} />
          <Text style={[tw`flex-1 text-center font-nunito-extrabold text-[18px]`, { color: c.title }]}>{t('avatar.choose')}</Text>
          <Pressable onPress={onClose} accessibilityRole='button' accessibilityLabel={t('common.cancel')} style={tw`w-10 h-10 items-center justify-center`}>
            <MaterialCommunityIcons name='close' size={24} color={c.title} />
          </Pressable>
        </View>

        <ScrollView contentContainerStyle={tw`px-6 pb-4`}>
          <AvatarEditor value={avatar} onChange={setAvatar} />
        </ScrollView>

        <View style={[tw`px-6 pt-3`, { paddingBottom: insets.bottom + 12 }]}>
          {failed && <Text style={[tw`font-nunito text-[12px] text-center mb-2`, { color: c.accent }]}>{t('profile.requestFailed')}</Text>}
          <GoldButton label={t('avatar.set')} onPress={save} disabled={saving} />
        </View>
      </View>
    </Modal>
  )
}
