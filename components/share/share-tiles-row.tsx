import { ACTION_CIRCLE } from '@/components/share/share-layout'
import { useShareColors } from '@/hooks/use-share-colors'
import tw from '@/lib/tailwind'
import { Ionicons } from '@expo/vector-icons'
import type { ComponentProps } from 'react'
import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native'

export interface ActionTile {
  id: string
  label: string
  icon: ComponentProps<typeof Ionicons>['name']
  /** Brand color of the circle. Plain actions use the neutral tile color. */
  color?: string
  onPress: () => void
}

interface ShareTilesRowProps {
  tiles: ActionTile[]
  /** The id of the tile whose job is running (it shows a spinner and the others wait), or null. */
  busy: string | null
  /** Tiles that stay pressable while a job runs (the Card editor). */
  alwaysEnabled?: string[]
}

/** The row at the bottom of the share sheet that scrolls sideways: one round tile per action or app. */
export function ShareTilesRow({ tiles, busy, alwaysEnabled = [] }: ShareTilesRowProps) {
  const c = useShareColors()

  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={tw`px-[12px] py-[4px]`}>
      {tiles.map((tile) => {
        const waiting = busy !== null && busy !== tile.id && !alwaysEnabled.includes(tile.id)
        return (
          <Pressable
            key={tile.id}
            onPress={tile.onPress}
            disabled={busy !== null && !alwaysEnabled.includes(tile.id)}
            accessibilityRole='button'
            accessibilityLabel={tile.label}
            style={({ pressed }) => [tw`items-center mx-[6px]`, { width: 64, opacity: pressed || waiting ? 0.6 : 1 }]}
          >
            <View
              style={[
                tw`items-center justify-center rounded-full`,
                { width: ACTION_CIRCLE, height: ACTION_CIRCLE, backgroundColor: tile.color ?? c.tileBg, borderWidth: tile.color ? 0 : 1, borderColor: c.rowBorder },
              ]}
            >
              {busy === tile.id ? (
                <ActivityIndicator color={tile.color ? '#FFFFFF' : c.accent} />
              ) : (
                <Ionicons name={tile.icon} size={26} color={tile.color ? '#FFFFFF' : c.accent} />
              )}
            </View>
            <Text numberOfLines={1} style={[tw`font-nunito text-[11px] mt-[6px]`, { color: c.text }]}>
              {tile.label}
            </Text>
          </Pressable>
        )
      })}
    </ScrollView>
  )
}
