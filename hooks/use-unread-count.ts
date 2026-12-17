import { useShareEvents } from '@/hooks/use-share-events'
import type { RootState } from '@/redux/store'
import { useSelector } from 'react-redux'

/** How many notifications in the centre have not been opened: reminders and shares. */
export const useUnreadCount = () => {
  const reminders = useSelector((state: RootState) => state.notifications.items.filter((item) => !item.read).length)
  const shares = useShareEvents().filter((event) => !event.read).length
  return reminders + shares
}
