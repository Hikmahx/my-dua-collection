import { FormInput } from '@/components/add-dua/form-field'
import { MAX_DUA_TAGS } from '@/constants/dua-config'
import { useAddDuaColors } from '@/hooks/use-add-dua-colors'
import { useT } from '@/hooks/use-t'
import { addTags } from '@/lib/dua-utils'
import tw from '@/lib/tailwind'
import { useState } from 'react'
import { Pressable, Text, View } from 'react-native'

/**
 * The tags of a dua in the add / edit form: the tags so far as chips (tap one to remove it) and a box to type the
 * next. A comma, return, or leaving the box adds what was typed. It stops taking tags at MAX_DUA_TAGS.
 */
export function TagsInput({ tags, onChange }: { tags: string[]; onChange: (tags: string[]) => void }) {
  const c = useAddDuaColors()
  const t = useT()
  const [draft, setDraft] = useState('')

  const commit = (text: string) => {
    const next = addTags(tags, text)
    if (next.length !== tags.length) onChange(next)
    setDraft('')
  }

  return (
    <View>
      {tags.length > 0 && (
        <View style={tw`flex-row flex-wrap gap-2 mb-2`}>
          {tags.map((tag) => (
            <Pressable
              key={tag}
              onPress={() => onChange(tags.filter((other) => other !== tag))}
              accessibilityRole="button"
              accessibilityLabel={t('addDua.tagRemoveA11y', { tag })}
              style={({ pressed }) => [
                tw`flex-row items-center px-3 py-1.5 rounded-full border ${c.border} ${c.inputBg}`,
                { opacity: pressed ? 0.8 : 1 },
              ]}
            >
              <Text style={tw`text-sm ${c.text}`}>{tag}</Text>
              <Text style={tw`ml-2 text-sm ${c.muted}`}>x</Text>
            </Pressable>
          ))}
        </View>
      )}

      {tags.length < MAX_DUA_TAGS && (
        <FormInput
          placeholder={t('addDua.tagsPlaceholder')}
          value={draft}
          onChangeText={(text) => (/[,\u060C]/.test(text) ? commit(text) : setDraft(text))}
          onSubmitEditing={() => commit(draft)}
          onBlur={() => commit(draft)}
          submitBehavior="submit"
          returnKeyType="done"
          autoCapitalize="none"
          autoCorrect={false}
        />
      )}

      <Text style={tw`mt-2 text-xs ${c.muted}`}>
        {t('addDua.tagsCount', { count: tags.length, max: MAX_DUA_TAGS })}. {t('addDua.tagsHint')}
      </Text>
    </View>
  )
}
