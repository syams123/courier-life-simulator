export function LoadingScreen({ phase, cancel, assetProgress }: {
  phase: 'module' | 'world'; cancel: () => void; assetProgress?: number
}) {
  const preparingWorld = phase === 'world'
  return (
    <div className="game-overlay splash">
      <div className="game-dialog loading-dialog">
        <img src="/icons/mark.svg" alt="" width="72" height="72" />
        <h1>MasKurir</h1>
        <p className="splash-brand">Life Simulator 3D</p>
        <p role="status">{preparingWorld ? 'Menyiapkan distrik dan fisika…' : 'Memuat modul permainan…'}</p>
        {assetProgress === undefined
          ? <progress aria-label="Tahap pemuatan permainan" max={2} value={Number(preparingWorld)} />
          : <progress aria-label="Progres pemuatan aset" max={100} value={assetProgress} />}
        <button className="secondary-button" type="button" onClick={cancel}>Batal</button>
      </div>
    </div>
  )
}
