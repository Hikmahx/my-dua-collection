import { combineReducers } from '@reduxjs/toolkit'
import collectionsReducer from './collectionsSlice'
import duasReducer from './duasSlice'
import exampleReducer from './exampleSlice'
import journalReducer from './journalSlice'
import kindredReducer from './kindredSlice'
import notificationsReducer from './notificationsSlice'
import settingsReducer from './settingsSlice'
import syncReducer from './syncSlice'
import tasbihReducer from './tasbihSlice'
import userReducer from './userSlice'

const rootReducer = combineReducers({
  example: exampleReducer,
  duas: duasReducer,
  collections: collectionsReducer,
  journal: journalReducer,
  kindred: kindredReducer,
  notifications: notificationsReducer,
  settings: settingsReducer,
  sync: syncReducer,
  tasbih: tasbihReducer,
  user: userReducer,
})

export type RootState = ReturnType<typeof rootReducer>
export default rootReducer
