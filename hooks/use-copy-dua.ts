import { DEFAULT_CARD_OPTIONS } from '@/constants/share-config'
import { useT } from '@/hooks/use-t'
import { useToast } from '@/hooks/use-toast'
import { copyText } from '@/lib/clipboard'
import { buildShareText } from '@/lib/share/share-text'
import type { Dua } from '@/redux/reducers/duasSlice'
import type { RootState } from '@/redux/store'
import { useSelector } from 'react-redux'

/**
 * The copy button of the Dua screen's bottom bar: copies the dua as text (title, Arabic, transliteration,
 * translation in the chosen language, source and the app's name) and says so in a toast.
 */
export function useCopyDua(dua: Dua) {
  const t = useT()
  const toast = useToast()
  const language = useSelector((state: RootState) => state.settings.translationLanguage)

  return async () => {
    try {
      await copyText(buildShareText(dua, language, DEFAULT_CARD_OPTIONS))
      toast.success(t('bar.copied'))
    } catch {
      toast.error(t('bar.copyError'))
    }
  }
}
