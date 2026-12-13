import { CollectionIcon, COLLECTION_ICON_KEYS, type CollectionIconKey } from '@/components/icons/collection-icons'
import { useCollectionEditColors } from '@/hooks/use-collection-edit-colors'
import { useT } from '@/hooks/use-t'
import tw from '@/lib/tailwind'
import { MaterialCommunityIcons } from '@expo/vector-icons'
import { useEffect, useRef, useState } from 'react'
import { Animated, Easing, Keyboard, Pressable, Text, View } from 'react-native'

/** Icons per row: with 50 icons the grid is 5 x 10. */
const COLUMNS = 5

interface CollectionIconPickerProps {
  value: CollectionIconKey
  onChange: (iconKey: CollectionIconKey) => void
}

/**
 * "Collection icon": one row showing the chosen icon and a chevron at the far end. Tapping it opens the grid of every
 * icon (`COLLECTION_ICON_KEYS`) like an accordion, and the chevron turns up; tapping again closes it. It starts closed
 * each time the dialog it sits in opens.
 */
export function CollectionIconPicker({ value, onChange }: CollectionIconPickerProps) {
  const c = useCollectionEditColors()
  const t = useT()
  const [open, setOpen] = useState(false)
  // The grid is laid out at its full height (out of the flow) so the open height is known to animate to
  const [gridHeight, setGridHeight] = useState(0)
  const progress = useRef(new Animated.Value(0)).current

  useEffect(() => {
    Animated.timing(progress, {
      toValue: open ? 1 : 0,
      duration: 250,
      easing: Easing.out(Easing.ease),
      useNativeDriver: false, // animates a height
    }).start()
  }, [open, progress])

  const toggle = () => {
    Keyboard.dismiss() // the grid would sit behind the keyboard
    setOpen((current) => !current)
  }

  const rotate = progress.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '180deg'] })
  const height = progress.interpolate({ inputRange: [0, 1], outputRange: [0, gridHeight] })

  return (
    <View>
      <Pressable
        onPress={toggle}
        accessibilityRole='button'
        accessibilityLabel={t('collectionForm.iconLabel')}
        accessibilityState={{ expanded: open }}
        style={({ pressed }) => [
          tw`h-[48px] rounded-[12px] border px-[12px] flex-row items-center`,
          { backgroundColor: c.row, borderColor: c.inputBorder, opacity: pressed ? 0.85 : 1 },
        ]}
      >
        <Text style={[tw`flex-1 font-nunito text-[14px]`, { color: c.text }]}>{t('collectionForm.iconLabel')}</Text>
        <CollectionIcon name={value} color={c.saveBg} size={22} />
        <Animated.View style={[tw`ml-[10px]`, { transform: [{ rotate }] }]}>
          <MaterialCommunityIcons name='chevron-down' size={24} color={c.muted} />
        </Animated.View>
      </Pressable>

      <Animated.View
        style={{ height, overflow: 'hidden' }}
        pointerEvents={open ? 'auto' : 'none'}
        accessibilityElementsHidden={!open}
        importantForAccessibility={open ? 'auto' : 'no-hide-descendants'}
      >
        <View
          onLayout={(event) => setGridHeight(event.nativeEvent.layout.height)}
          style={tw`absolute left-0 right-0 top-0 flex-row flex-wrap pt-[8px]`}
        >
          {COLLECTION_ICON_KEYS.map((key) => (
            <IconTile key={key} iconKey={key} selected={key === value} onPress={() => onChange(key)} />
          ))}
        </View>
      </Animated.View>
    </View>
  )
}

interface IconTileProps {
  iconKey: CollectionIconKey
  selected: boolean
  onPress: () => void
}

/** One square in the grid. The chosen one has a border and a tick. */
function IconTile({ iconKey, selected, onPress }: IconTileProps) {
  const c = useCollectionEditColors()

  return (
    <View style={{ width: `${100 / COLUMNS}%`, padding: 4 }}>
      <Pressable
        onPress={onPress}
        accessibilityRole='radio'
        accessibilityLabel={iconKey}
        accessibilityState={{ checked: selected }}
        style={({ pressed }) => [
          tw`rounded-[14px] items-center justify-center`,
          {
            aspectRatio: 1,
            backgroundColor: c.dialog.keepBg,
            borderWidth: 2,
            borderColor: selected ? c.saveBg : 'transparent',
            opacity: pressed ? 0.7 : 1,
          },
        ]}
      >
        <CollectionIcon name={iconKey} color={selected ? c.saveBg : c.dialog.title} size={24} />
        {selected && (
          <View
            style={[
              tw`absolute w-[18px] h-[18px] rounded-full items-center justify-center`,
              { top: -6, right: -6, backgroundColor: c.saveBg },
            ]}
          >
            <MaterialCommunityIcons name='check' size={12} color={c.saveText} />
          </View>
        )}
      </Pressable>
    </View>
  )
}
