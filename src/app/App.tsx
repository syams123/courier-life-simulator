import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { newProfile } from '../game/session/profile'
import type { Profile } from '../game/session/profile'
import { createSession } from '../game/session/session'
import { useOfflineUpdate } from '../platform/pwa/useOfflineUpdate'
import type { Quality } from '../platform/storage/database'
import { loadProfile, saveProfile } from '../platform/storage/profile'
import { GameBoundary } from './GameBoundary'
import { usePreferences } from './preferencesStore'

const Play = lazy(() => import('../game/session/Play'))

export function App() {
  const { reduceMotion, quality, status, setReduceMotion, setQuality } = usePreferences()
  const { updateAvailable, updateServiceWorker } = useOfflineUpdate()
  const [saved, setSaved] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)
  const [confirmNew, setConfirmNew] = useState(false)
  const [readError, setReadError] = useState(false)
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'error'>('idle')
  const [game, setGame] = useState<{ session: ReturnType<typeof createSession>; fresh: boolean } | null>(null)
  const queue = useRef(Promise.resolve())
  const sequence = useRef(0)
  const ready = useRef(false)

  useEffect(() => {
    let active = true
    void loadProfile().then((profile) => {
      if (active) setSaved(profile)
    }, () => {
      if (active) setReadError(true)
    }).finally(() => {
      if (active) setLoading(false)
    })
    return () => { active = false }
  }, [])

  function save(profile: Profile) {
    const ticket = ++sequence.current
    setSaveStatus('saving')
    queue.current = queue.current.then(async () => {
      try {
        await saveProfile(profile)
        setSaved(profile)
        setReadError(false)
        if (sequence.current === ticket) setSaveStatus('idle')
      } catch {
        if (sequence.current === ticket) setSaveStatus('error')
      }
    })
  }

  function launch(profile: Profile, fresh = false) {
    if (ready.current) return
    ready.current = true
    setConfirmNew(false)
    setGame({ session: createSession(profile, save), fresh })
  }

  function leave() {
    setGame(null)
    ready.current = false
  }

  if (game) {
    return <GameBoundary leave={leave}>
      <Suspense fallback={<div className="game-overlay"><div className="game-dialog loading-dialog" role="status">
        <img src="/icons/mark.svg" alt="" width="64" height="64" />
        <p>Memuat modul permainan…</p>
        <progress max={2} value={0} aria-label="Tahap pemuatan permainan" />
        <button type="button" onClick={leave}>Batal</button>
      </div></div>}>
        <Play session={game.session} fresh={game.fresh} leave={leave} saveStatus={saveStatus} />
      </Suspense>
    </GameBoundary>
  }

  const preferencesDisabled = status === 'loading' || status === 'saving' || status === 'load-error'
  const startDisabled = loading || saveStatus === 'saving'
  return (
    <div className="shell" data-reduce-motion={reduceMotion}>
      <a className="skip-link" href="#konten">Lewati ke konten</a>
      <header className="topbar">
        <div className="frame topbar-inner">
          <a href="./" className="brand"><img src="/icons/mark.svg" width="36" height="36" alt="" /> MasKurir Express</a>
          <nav aria-label="Menu utama"><a href="#pengaturan">Pengaturan</a><a href="#kredit">Kredit</a></nav>
        </div>
      </header>
      <main id="konten" className="frame main">
        <section className="hero" aria-labelledby="judul">
          <div className="hero-content">
            <h1 id="judul">MasKurir:<span> Life Simulator 3D</span></h1>
            <p className="tagline">Dari Antar Paket, Jadi Bos Ekspedisi.</p>
            <div className="menu-actions">
              <button type="button" disabled={startDisabled} onClick={() => {
                if (saved || readError) setConfirmNew(true)
                else launch(newProfile(), true)
              }}>Mulai Baru</button>
              <button type="button" className="secondary-button" disabled={startDisabled || saved === null}
                onClick={() => { if (saved) launch(saved) }}>Lanjutkan</button>
            </div>
            {confirmNew && <div className="new-confirm" role="alert">
              <p>Mulai baru akan mengganti progres tersimpan.</p>
              <button type="button" disabled={startDisabled} onClick={() => launch(newProfile(), true)}>Ganti progres</button>
              <button type="button" className="secondary-button" onClick={() => setConfirmNew(false)}>Batal</button>
            </div>}
            {readError && <p role="alert">Progres lokal gagal dibaca.</p>}
            {saveStatus === 'error' && <p role="alert">Progres terakhir gagal disimpan.</p>}
          </div>
          <div className="hero-art" aria-hidden="true"><img className="hero-mark" src="/icons/mark.svg" width="192" height="192" alt="" /></div>
        </section>
        <div className="menu-panels">
          <section id="pengaturan" className="settings" aria-labelledby="judul-pengaturan">
            <h2 id="judul-pengaturan">Pengaturan</h2>
            <label className="setting-row"><span>Kurangi animasi</span>
              <input type="checkbox" checked={reduceMotion} disabled={preferencesDisabled}
                onChange={(event) => void setReduceMotion(event.currentTarget.checked)} />
            </label>
            <label className="setting-row"><span>Kualitas grafis</span>
              <select value={quality} disabled={preferencesDisabled} onChange={(event) => void setQuality(event.currentTarget.value as Quality)}>
                <option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option>
              </select>
            </label>
            <div role="status">
              {status === 'saving' && 'Menyimpan pengaturan…'}
              {status === 'load-error' && 'Penyimpanan lokal tidak tersedia.'}
              {status === 'save-error' && 'Pengaturan gagal disimpan. Coba lagi.'}
            </div>
            {updateAvailable && <button type="button" onClick={() => void updateServiceWorker()}>Muat versi terbaru</button>}
          </section>
          <section id="kredit" className="settings" aria-labelledby="judul-kredit">
            <h2 id="judul-kredit">Kredit</h2>
            <p>Logo, karakter sementara, motor, dan lingkungan prosedural dibuat untuk MasKurir.</p>
            <p>
              {import.meta.env.PROD && <><a href="/third-party-licenses.md">Lisensi dependensi</a> · </>}
              <a href="/WORKBOX-LICENSE.txt">Lisensi Workbox</a>
            </p>
          </section>
        </div>
      </main>
      <footer className="frame footer">MasKurir Express</footer>
    </div>
  )
}
