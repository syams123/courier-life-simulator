import { openDB } from 'idb'
import type { DBSchema } from 'idb'
import type { Profile } from '../../game/session/profile'

export type Quality = 'low' | 'medium' | 'high'

export interface Preferences {
  reduceMotion: boolean
  quality?: Quality
}

interface LocalDatabase extends DBSchema {
  preferences: { key: 'current'; value: Preferences }
  profiles: { key: 'current'; value: Profile }
}

export function openLocalDatabase() {
  return openDB<LocalDatabase>('maskurir-local', 2, {
    upgrade(db, oldVersion) {
      if (oldVersion < 1) db.createObjectStore('preferences')
      if (oldVersion < 2) db.createObjectStore('profiles')
    },
  })
}
