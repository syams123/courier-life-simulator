import { create } from 'zustand'
import { readPreferences, writePreferences } from '../platform/storage/preferences'

interface PreferenceState {
  reduceMotion: boolean
  status: 'loading' | 'ready' | 'saving' | 'load-error' | 'save-error'
  load: () => Promise<void>
  setReduceMotion: (enabled: boolean) => Promise<void>
}

export const usePreferences = create<PreferenceState>((set, get) => ({
  reduceMotion: false,
  status: 'loading',
  async load() {
    try {
      const preferences = await readPreferences()
      set({ ...preferences, status: 'ready' })
    } catch {
      set({ status: 'load-error' })
    }
  },
  async setReduceMotion(enabled) {
    const { status } = get()
    if (status !== 'ready' && status !== 'save-error') return

    set({ status: 'saving' })
    try {
      await writePreferences({ reduceMotion: enabled })
      set({ reduceMotion: enabled, status: 'ready' })
    } catch {
      set({ status: 'save-error' })
    }
  },
}))
