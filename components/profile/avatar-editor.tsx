import { useT } from '@/hooks/use-t'
import { AvatarCircle } from '@/components/avatar/avatar-circle'
import { ColorSwatches } from '@/components/profile/color-swatches'
import { SegmentedControl } from '@/components/settings/segmented-control'
import { ToggleSwitch } from '@/components/settings/toggle-switch'
import {
  AVATAR_COLOR_FIELDS,
  AVATAR_PALETTES,
  type AvatarColorKey,
  type AvatarConfig,
  type AvatarGender,
} from '@/constants/avatar-config'
import { useSettingsColors } from '@/hooks/use-settings-colors'
import tw from '@/lib/tailwind'
import type { TranslationKey } from '@/locales'
import { useState } from 'react'
import { Pressable, Text, useWindowDimensions, View } from 'react-native'

const FIELD_LABEL_KEYS = {
  skin: 'avatar.skin',
  hair: 'avatar.hair',
  shirt: 'avatar.shirt',
  cap: 'avatar.cap',
  hijab: 'avatar.hijab',
} as const satisfies Record<AvatarColorKey, TranslationKey>

interface AvatarEditorProps {
  value: AvatarConfig
  onChange: (next: AvatarConfig) => void
}

/** The on / off extras of the female avatar. */
const FEMALE_TOGGLES = [
  { key: 'undercap', label: 'avatar.underCap' },
  { key: 'niqab', label: 'avatar.niqab' },
] as const

const randomOf = <T,>(items: readonly T[]) => items[Math.floor(Math.random() * items.length)]

/**
 * A live preview, the male / female choice, and one tab of colors at a time, so it fits small screens without
 * scrolling through every part.
 */
export function AvatarEditor({ value, onChange }: AvatarEditorProps) {
  const c = useSettingsColors()
  const t = useT()
  const [tab, setTab] = useState<AvatarColorKey>('skin')
  const { height } = useWindowDimensions()
  const female = value.gender === 'female'
  const genders: { id: AvatarGender; label: string }[] = [
    { id: 'male', label: t('avatar.male') },
    { id: 'female', label: t('avatar.female') },
  ]
  // the female cap color belongs to the under-cap, so it only shows when that is on
  const fields = AVATAR_COLOR_FIELDS.filter(
    (field) => !field.gender || field.gender === value.gender || (field.key === 'cap' && value.undercap && !value.niqab),
  )
  const current = fields.some((field) => field.key === tab) ? tab : 'skin'

  const surprise = () => {
    const next = { ...value }
    for (const { key } of AVATAR_COLOR_FIELDS) next[key] = randomOf(AVATAR_PALETTES[key])
    onChange(next)
  }

  return (
    <View>
      <View style={tw`items-center mb-3`}>
        <AvatarCircle config={value} size={height < 700 ? 104 : 144} />
        <Pressable onPress={surprise} accessibilityRole='button' style={tw`py-2 px-4 mt-1`}>
          <Text style={[tw`font-nunito-semibold text-[13px]`, { color: c.accent }]}>{t('avatar.surprise')}</Text>
        </Pressable>
      </View>

      <SegmentedControl
        options={genders}
        value={value.gender}
        onChange={(gender) => onChange({ ...value, gender })}
        accessibilityLabel={t('avatar.gender')}
      />

      {female &&
        // the niqab covers the under-cap, so its switch is hidden then
        FEMALE_TOGGLES.filter(({ key }) => !(key === 'undercap' && value.niqab)).map(({ key, label }) => (
          <View key={key} style={tw`flex-row items-center justify-between mt-3`}>
            <Text style={[tw`font-nunito-semibold text-[14px]`, { color: c.title }]}>{t(label)}</Text>
            <ToggleSwitch
              value={!!value[key]}
              onValueChange={(on) => onChange({ ...value, [key]: on })}
              accessibilityLabel={t(label)}
            />
          </View>
        ))}

      <View style={tw`mt-4`}>
        <SegmentedControl
          options={fields.map(({ key }) => ({ id: key, label: t(FIELD_LABEL_KEYS[key]) }))}
          value={current}
          onChange={setTab}
          accessibilityLabel={t('avatar.choose')}
        />
      </View>

      <ColorSwatches
        label={t(FIELD_LABEL_KEYS[current])}
        colors={AVATAR_PALETTES[current]}
        value={value[current]}
        onChange={(color) => onChange({ ...value, [current]: color })}
      />
    </View>
  )
}
