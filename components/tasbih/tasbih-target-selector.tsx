import { useT } from '@/hooks/use-t'
import { PRESET_TARGETS } from '@/constants/tasbih-config'
import { useTasbihColors } from '@/hooks/use-tasbih-colors'
import tw from '@/lib/tailwind'
import { Pressable, Text, View } from 'react-native'

function Pill({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  const c = useTasbihColors()
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole='button'
      accessibilityState={{ selected: active }}
      style={({ pressed }) => [
        tw`h-[29px] rounded-full px-[14px] items-center justify-center border mr-[6px] flex-shrink`,
        {
          backgroundColor: active ? c.pillActiveBg : c.pillBg,
          borderColor: active ? c.pillActiveBg : c.pillBorder,
          opacity: pressed ? 0.8 : 1,
        },
      ]}
    >
      <Text
        numberOfLines={1}
        style={[
          active ? tw`font-nunito-semibold` : tw`font-nunito`,
          { fontSize: 12, color: active ? c.pillActiveText : c.pillText },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  )
}

interface TasbihTargetSelectorProps {
  target: number
  onSelectPreset: (target: number) => void
  onSelectCustom: () => void
}

/** 33 / 100 / Custom pills. "Custom" is selected for any other target and shows its value. */
export function TasbihTargetSelector({
  target,
  onSelectPreset,
  onSelectCustom,
}: TasbihTargetSelectorProps) {
  const isCustom = !(PRESET_TARGETS as readonly number[]).includes(target)
  const t = useT()
  // shrinks (the pills get tighter) instead of pushing the sound and vibration buttons off the screen
  return (
    <View style={tw`flex-row flex-shrink mr-[8px]`}>
      {PRESET_TARGETS.map((preset) => (
        <Pill key={preset} label={String(preset)} active={target === preset} onPress={() => onSelectPreset(preset)} />
      ))}
      <Pill
        label={isCustom ? t('tasbih.customValue', { target }) : t('tasbih.custom')}
        active={isCustom}
        onPress={onSelectCustom}
      />
    </View>
  )
}
