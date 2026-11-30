import { openLocalDatabase } from './database'
import type { Preferences } from './database'

export async function readPreferences(): Promise<Preferences> {
  const db = await openLocalDatabase()
  try {
    return (await db.get('preferences', 'current')) ?? { reduceMotion: false }
  } finally {
    db.close()
  }
}

export async function writePreferences(preferences: Preferences): Promise<void> {
  const db = await openLocalDatabase()
  try {
    await db.put('preferences', preferences, 'current')
  } finally {
    db.close()
  }
}
