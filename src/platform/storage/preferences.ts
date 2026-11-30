import { openDB } from 'idb'
import type { DBSchema } from 'idb'

export interface Preferences {
  reduceMotion: boolean
}

interface LocalDatabase extends DBSchema {
  preferences: { key: 'current'; value: Preferences }
}

function openPreferences() {
  return openDB<LocalDatabase>('maskurir-local', 1, {
    upgrade(db) {
      db.createObjectStore('preferences')
    },
  })
}

export async function readPreferences(): Promise<Preferences> {
  const db = await openPreferences()
  try {
    return (await db.get('preferences', 'current')) ?? { reduceMotion: false }
  } finally {
    db.close()
  }
}

export async function writePreferences(preferences: Preferences): Promise<void> {
  const db = await openPreferences()
  try {
    await db.put('preferences', preferences, 'current')
  } finally {
    db.close()
  }
}
