import { FormField } from '@/components/add-dua/form-field'
import { CollectionFormDialog } from '@/components/collection-edit/collection-form-dialog'
import { useAddDuaColors } from '@/hooks/use-add-dua-colors'
import type { CollectionChoice } from '@/hooks/use-collection-choice'
import { useT } from '@/hooks/use-t'
import tw from '@/lib/tailwind'
import { Feather } from '@expo/vector-icons'
import { Pressable, Text, View } from 'react-native'

/**
 * Collection = the user's own collections as pills (a dua can belong to several). "+" opens the new collection
 * dialog (name and icon); the collection only exists once the form is saved. State comes from `useCollectionChoice`.
 */
export function CollectionField({ choice, last = false }: { choice: CollectionChoice; last?: boolean }) {
  const c = useAddDuaColors()
  const t = useT()
  const { userCollections, pendingCollections, selectedIds, toggle, newCollection } = choice

  return (
    <FormField label={t('addDua.collection')} last={last}>
      {userCollections.length === 0 && pendingCollections.length === 0 && (
        <Text style={tw`text-xs mb-2 ${c.muted}`}>{t('addDua.noCollections')}</Text>
      )}

      <View style={tw`flex-row flex-wrap gap-2`}>
        {[...userCollections, ...pendingCollections].map((collection) => {
          const selected = selectedIds.includes(collection.id)
          return (
            <Pressable
              key={collection.id}
              onPress={() => toggle(collection.id)}
              accessibilityRole='button'
              accessibilityState={{ selected }}
              style={({ pressed }) => [
                tw`px-4 py-2 rounded-full border ${c.border} ${selected ? 'bg-dark-emerald' : c.inputBg}`,
                { opacity: pressed ? 0.8 : 1 },
              ]}
            >
              <Text style={tw`text-sm font-semibold ${selected ? 'text-light-grayish-text' : c.text}`}>
                {collection.name}
              </Text>
            </Pressable>
          )
        })}

        {/* The "+" pill, always last */}
        <Pressable
          onPress={newCollection.open}
          accessibilityRole='button'
          accessibilityLabel={t('addDua.newCollectionA11y')}
          style={({ pressed }) => [
            tw`px-4 py-2 rounded-full border ${c.border} ${c.inputBg} flex-row items-center`,
            { opacity: pressed ? 0.8 : 1 },
          ]}
        >
          <Feather name='plus' size={16} color={c.icon} />
        </Pressable>
      </View>

      <CollectionFormDialog {...newCollection.dialogProps} />
    </FormField>
  )
}
