import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it } from 'vitest'
import { readPreferences, writePreferences } from '../../src/platform/storage/preferences'

beforeEach(async () => {
  await new Promise<void>((resolve, reject) => {
    const request = indexedDB.deleteDatabase('maskurir-local')
    request.onsuccess = () => resolve()
    request.onerror = () => reject(request.error)
    request.onblocked = () => reject(new Error('Database masih terbuka.'))
  })
})

describe('Preferensi lokal', () => {
  it('mengembalikan pengaturan awal untuk instalasi baru', async () => {
    await expect(readPreferences()).resolves.toEqual({ reduceMotion: false })
  })

  it('membaca perubahan setelah membuka kembali database', async () => {
    await writePreferences({ reduceMotion: true })
    await expect(readPreferences()).resolves.toEqual({ reduceMotion: true })
    await writePreferences({ reduceMotion: false })
    await expect(readPreferences()).resolves.toEqual({ reduceMotion: false })
  })
})
