import { useDuaListColors } from '@/hooks/use-dua-list-colors'
import tw from '@/lib/tailwind'
import { MaterialCommunityIcons } from '@expo/vector-icons'
import { Pressable, Text } from 'react-native'

interface FilterChipProps {
  label: string
  /** How many values are ticked. Shown as "Tag · 2" and the chip lights up. */
  count: number
  onPress: () => void
}

/** A dropdown button of the search screen: the filter's name, a chevron, and the number ticked. */
export function FilterChip({ label, count, onPress }: FilterChipProps) {
  const c = useDuaListColors()
  const active = count > 0

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole='button'
      accessibilityState={{ selected: active }}
      accessibilityLabel={active ? `${label}, ${count}` : label}
      style={({ pressed }) => [
        tw`flex-row items-center h-[34px] rounded-full pl-[14px] pr-[10px] mr-[8px] border`,
        {
          backgroundColor: active ? c.pillBg : c.row,
          borderColor: active ? c.accent : 'transparent',
          opacity: pressed ? 0.8 : 1,
        },
      ]}
    >
      <Text style={[tw`font-nunito-semibold text-[13px]`, { color: active ? c.accent : c.subtitle }]}>
        {active ? `${label} · ${count}` : label}
      </Text>
      <MaterialCommunityIcons
        name='chevron-down'
        size={18}
        color={active ? c.accent : c.subtitle}
        style={tw`ml-[2px]`}
      />
    </Pressable>
  )
}
