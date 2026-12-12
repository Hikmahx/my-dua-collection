import { journalTheme } from '@/constants/journal-theme'
import { useColorScheme } from '@/hooks/use-color-scheme'

/** The Dua journal palette for the current light / dark mode. */
export const useJournalColors = () => journalTheme[useColorScheme() === 'dark' ? 'dark' : 'light']
