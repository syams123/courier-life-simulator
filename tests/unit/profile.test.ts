import 'fake-indexeddb/auto'
import { openDB } from 'idb'
import { describe, expect, it } from 'vitest'
import { newProfile } from '../../src/game/session/profile'
import { readPreferences } from '../../src/platform/storage/preferences'
import { loadProfile, saveProfile } from '../../src/platform/storage/profile'

describe('Checkpoint IndexedDB', () => {
  it('memigrasi database Phase 0, menyimpan progres, dan menolak versi yang tidak dikenal', async () => {
    const old = await openDB('maskurir-local', 1, {
      upgrade(db) { db.createObjectStore('preferences') },
    })
    await old.put('preferences', { reduceMotion: true }, 'current')
    old.close()

    expect(await loadProfile()).toBeNull()
    expect(await readPreferences()).toEqual({ reduceMotion: true })
    const profile = { ...newProfile(), stage: 'complete' as const, parcel: 'delivered' as const, money: 25000, xp: 40 }
    await saveProfile(profile)
    expect(await loadProfile()).toEqual(profile)
    await expect(saveProfile({ ...profile, money: 50000 })).rejects.toThrow('Checkpoint tidak valid.')
    const db = await openDB('maskurir-local', 2)
    await db.put('profiles', { ...profile, version: 2 }, 'current')
    db.close()
    await expect(loadProfile()).rejects.toThrow('Format progres tidak dapat dibaca.')
  })
})
