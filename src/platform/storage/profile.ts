import { isProfile } from '../../game/session/profile'
import type { Profile } from '../../game/session/profile'
import { openLocalDatabase } from './database'

export async function loadProfile(): Promise<Profile | null> {
  const db = await openLocalDatabase()
  try {
    const value = await db.get('profiles', 'current')
    if (value === undefined) return null
    if (!isProfile(value)) throw new Error('Format progres tidak dapat dibaca.')
    return value
  } finally {
    db.close()
  }
}

export async function saveProfile(profile: Profile): Promise<void> {
  if (!isProfile(profile)) throw new Error('Checkpoint tidak valid.')
  const db = await openLocalDatabase()
  try {
    await db.put('profiles', profile, 'current')
  } finally {
    db.close()
  }
}
