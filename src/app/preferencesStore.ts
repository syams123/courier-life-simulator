import { create } from 'zustand'
import { readPreferences, writePreferences } from '../platform/storage/preferences'

import type { Quality } from '../platform/storage/database'

interface PreferenceState {
  reduceMotion: boolean
  quality: Quality
  status: 'loading' | 'ready' | 'saving' | 'load-error' | 'save-error'
  setQuality: (quality: Quality) => Promise<void>
  load: () => Promise<void>
  setReduceMotion: (enabled: boolean) => Promise<void>
}

export const usePreferences = create<PreferenceState>((set, get) => ({
  reduceMotion: false,
  quality: 'medium',
  status: 'loading',
  async load() {
    try {
      const preferences = await readPreferences()
      set({ ...preferences, quality: preferences.quality ?? 'medium', status: 'ready' })
    } catch {
      set({ status: 'load-error' })
    }
  },
  async setReduceMotion(enabled) {
    const { status } = get()
    if (status !== 'ready' && status !== 'save-error') return

    set({ status: 'saving' })
    try {
      await writePreferences({ reduceMotion: enabled, quality: get().quality })
      set({ reduceMotion: enabled, status: 'ready' })
    } catch {
      set({ status: 'save-error' })
    }
  },
  async setQuality(quality) {
    const { status, reduceMotion } = get()
    if (status !== 'ready' && status !== 'save-error') return

    set({ status: 'saving' })
    try {
      await writePreferences({ reduceMotion, quality })
      set({ quality, status: 'ready' })
    } catch {
      set({ status: 'save-error' })
    }
  },
}))
