import { useOfflineUpdate } from '../platform/pwa/useOfflineUpdate'
import { usePreferences } from './preferencesStore'

export function App() {
  const { reduceMotion, status, setReduceMotion } = usePreferences()
  const { updateAvailable, updateServiceWorker } = useOfflineUpdate()

  return (
    <div className="shell" data-reduce-motion={reduceMotion}>
      <a className="skip-link" href="#konten">Lewati ke konten</a>
      <header className="topbar">
        <div className="frame topbar-inner">
          <a href="./" className="brand">
            <img src="/icons/mark.svg" width="36" height="36" alt="" />
            MasKurir Express
          </a>
          <a href="#pengaturan">Pengaturan</a>
        </div>
      </header>
      <main id="konten" className="frame main">
        <section className="hero" aria-labelledby="judul">
          <div>
            <h1 id="judul">MasKurir<span>: Life Simulator 3D</span></h1>
            <p className="tagline">Dari Antar Paket, Jadi Bos Ekspedisi.</p>
            <p>Versi ini menyediakan fondasi aplikasi. Gameplay akan dimulai pada fase berikutnya.</p>
          </div>
          <img className="hero-mark" src="/icons/mark.svg" width="192" height="192" alt="" />
        </section>
        <section id="pengaturan" className="settings" aria-labelledby="judul-pengaturan">
          <h2 id="judul-pengaturan">Pengaturan</h2>
          <label className="setting-row">
            <span>Kurangi animasi</span>
            <input
              type="checkbox"
              checked={reduceMotion}
              disabled={status === 'loading' || status === 'saving' || status === 'load-error'}
              onChange={(event) => void setReduceMotion(event.currentTarget.checked)}
            />
          </label>
          <div role="status">
            {status === 'saving' && 'Menyimpan pengaturan…'}
            {status === 'load-error' && 'Penyimpanan lokal tidak tersedia.'}
            {status === 'save-error' && 'Pengaturan gagal disimpan. Coba lagi.'}
          </div>
          {updateAvailable && <button type="button" onClick={() => void updateServiceWorker()}>Muat versi terbaru</button>}
        </section>
      </main>
      <footer className="frame footer">MasKurir Express</footer>
    </div>
  )
}
